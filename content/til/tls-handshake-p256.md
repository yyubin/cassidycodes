> 개발 서버에서 LLM API 호출이 간헐적으로 끊기던 문제를, 네트워크 장비는 건드리지 않고 앱 설정만 바꿔서 당일 해결한 기록. 인증서 문제도 아니고, 앱 버그도 아니고, 클라우드 쪽 장애도 아니었음.

## 문제 상황

개발 서버에 올라가 있는 AI 서비스에서 Azure OpenAI를 호출할 때, **응답을 받기도 전에 연결이 끊기는 일**이 반복됐다.

앱에는 재시도 로직(최대 3회 시도)이 있어서 한 번 끊기면 다시 붙긴 하는데, 세 번 연속으로 끊기면 결국 사용자 화면에 「AI 응답을 받지 못했습니다」가 뜨는 구조였다. LLM을 호출하는 기능이면 예외 없이 전부 영향을 받았음.

처음엔 당연히 타임아웃이나 API 쪽 rate limit 같은 걸 의심했는데, 로그를 보면 요청을 보내고 응답을 기다리다 끊기는 게 아니라 **연결을 맺는 단계**에서 끊기고 있었다.  

"되다가 안 되다가" 하는 게 제일 사람을 괴롭게 만든다. 항상 안 되면 차라리 쉬운데..

## 환경

| 구분 | 내용 |
|------|------|
| 서버 호스트 | Ubuntu 24.04.3 LTS · 커널 6.8 · Docker 29.0.2 (rootless) |
| 호스트 TLS 스택 | OpenSSL 3.0.13 · Python 3.12.3 · curl 8.5.0 |
| AI 서비스 컨테이너 | Debian 13 (trixie) · Python 3.12.16 · **OpenSSL 3.5.7** · curl 8.14.1 |
| HTTP 클라이언트 | langchain-openai 1.3.2 · openai 2.54.0 · httpx 0.28.1 |
| 연결 대상 | Azure OpenAI 엔드포인트 (HTTPS · TLS 1.3) |

여기서 눈여겨볼 건 **OpenSSL 버전**이다. 컨테이너는 3.5 계열이고, 호스트는 3.0 계열이다. 이게 나중에 원인을 좁히는 단서가 된다.

## 원인 분석

### 1. TLS 1.3 핸드셰이크와 key share

TLS 1.3에서 클라이언트는 첫 메시지인 `ClientHello`에 **어떤 키 교환 그룹(named group)을 쓸지**와 함께, 그 그룹으로 미리 만든 공개키(`key_share`)를 같이 실어 보낸다. 서버가 그중 하나를 고르면 바로 키 교환이 끝나는 구조라 1-RTT로 핸드셰이크가 끝난다.

```plain
Client                                   Server
  │  ClientHello                           │
  │   - supported_groups: [A, B, C ...]    │
  │   - key_share: A의 공개키              │
  │ ─────────────────────────────────────▶ │
  │                                        │
  │  ServerHello (key_share: A) ...        │
  │ ◀───────────────────────────────────── │
```

문제는 **클라이언트가 어떤 그룹을 먼저 제안하느냐**가 OpenSSL 버전마다 다르다는 점이다.

- **OpenSSL 3.0 계열**: `X25519`를 먼저 제안
- **OpenSSL 3.5 계열**: 양자내성 하이브리드인 `X25519MLKEM768`을 기본으로 먼저 제안

> X25519MLKEM768은 기존 X25519에 ML-KEM(양자내성 KEM)을 섞은 하이브리드 방식이다. 최신 브라우저와 OpenSSL 3.5부터 기본값으로 켜지는 추세임.

즉 컨테이너든 호스트든, 기본 설정에서는 둘 다 **X25519 계열**을 우선 쓰고 있었다.

### 2. 그룹별로 쪼개서 반복 측정

추측만으로는 답이 안 나와서, 키 교환 그룹을 하나씩 고정해놓고 같은 엔드포인트에 반복 연결을 시도했다. 방법은 단순하다.

```bash
# 그룹을 고정해서 N번 연결해보고 성공 횟수를 센다
HOST=your-endpoint.openai.azure.com
for group in X25519 X25519MLKEM768 P-256; do
  ok=0
  for i in $(seq 1 12); do
    if timeout 10 openssl s_client -connect "$HOST:443" -servername "$HOST" \
         -tls1_3 -groups "$group" </dev/null 2>/dev/null \
         | grep -q "Verify return code: 0"; then
      ok=$((ok+1))
    fi
  done
  echo "$group: $ok/12"
done
```

결과는 꽤 극단적으로 나왔다.

| 설정 | 성공 | 성공률 |
|------|------|------|
| 기본 설정 (조치 전) | 27회 중 11회 | **41%** (측정 회차별 25~53%) |
| X25519 계열만 | 27회 중 0회 | **0%** |
| P-256만 | 12회 중 12회 | **100%** |

X25519 계열은 **한 번도** 성공하지 못했고, P-256은 **한 번도** 실패하지 않았다.  

그럼 기본 설정은 왜 50% 언저리에서 흔들렸느냐. 기본 설정에서는 X25519 계열 key share가 통과하지 못했을 때 P-256 쪽으로 협상이 넘어가는 경우가 있었고, 매 연결마다 어느 쪽으로 붙느냐가 달라서 결과가 들쭉날쭉했던 것이다.

나흘 뒤(2026-11-23) 같은 컨테이너에서 다시 측정해봐도 양상은 똑같았다.

```plain
기본            4/8
X25519          0/8
X25519MLKEM768  0/8
P-256           8/8
```

### 3. 어디서 끊기는가

- 컨테이너 안(OpenSSL 3.5)과 서버 호스트(OpenSSL 3.0)에서 **결과가 같았다**. 
  → 컨테이너 네트워크나 Docker 설정 문제가 아니다.
- Azure 쪽은 X25519를 정상 지원하는 엔드포인트다. 
  → 서버 측 문제도 아니다.
- 그룹 하나만 바꿨을 뿐인데 0% ↔ 100%로 갈린다. 
  → 앱 코드 문제도 아니다.

결국 남는 건 **개발 서버에서 Azure로 나가는 사이의 네트워크 장비**(방화벽, 프록시, DPI 장비 등)가 X25519 계열의 핸드셰이크를 제대로 통과시키지 못하고 연결을 끊는다는 결론이었다.

> 참고로 X25519MLKEM768은 key share 크기가 1KB를 넘어서 `ClientHello`가 TCP 세그먼트 하나에 안 들어가고 쪼개지는데, 이걸 제대로 처리 못하는 미들박스가 꽤 있다고 알려져 있다. 다만 이번 케이스는 작은 X25519 단독으로도 0%였기 때문에 "크기 문제"만으로는 설명이 안 된다. 장비 내부에서 정확히 뭘 보고 끊는지는 장비를 직접 볼 수 없어서 확인하지 못했음.

## 해결

### 1. 원칙

네트워크 장비 설정을 바꾸는 게 근본적인 해결이긴 하지만, 그건 내 손을 떠난 영역이고 시간도 오래 걸린다. 그래서 앱 쪽에서 할 수 있는 조치를 하되, 다음은 지키기로 했다.

- **인증서 검증은 절대 끄지 않는다** (`verify=False` 같은 우회 금지)
- **TLS 버전은 낮추지 않는다** (TLS 1.3 유지)
- **설정값으로 되돌릴 수 있게** 만든다 (네트워크가 개선되면 코드 수정 없이 복귀)

### 2. 키 교환 그룹을 P-256으로 고정

Azure와 연결할 때 쓰는 키 교환 그룹을, 측정에서 100% 통과한 **P-256(secp256r1) 하나로 고정**했다. P-256은 TLS에서 가장 오래, 가장 널리 쓰여온 표준 곡선이라 보안 강도 면에서도 문제가 없다.

Python(httpx) 기준으로는 `SSLContext`를 직접 만들어서 넘겨주면 된다.

```python
import os
import ssl

import certifi
import httpx
from langchain_openai import AzureChatOpenAI

def build_ssl_context() -> ssl.SSLContext:
    ctx = ssl.create_default_context(cafile=certifi.where())  # 인증서 검증 그대로
    ctx.minimum_version = ssl.TLSVersion.TLSv1_3

    # 비워두면 OpenSSL 기본값(X25519 계열 우선)으로 동작 → 원복 스위치
    curve = os.getenv("LLM_TLS_CURVE", "prime256v1")
    if curve:
        ctx.set_ecdh_curve(curve)
    return ctx

ssl_ctx = build_ssl_context()

llm = AzureChatOpenAI(
    # ... endpoint, deployment, api_version 등
    http_client=httpx.Client(verify=ssl_ctx),
    http_async_client=httpx.AsyncClient(verify=ssl_ctx),
)
```

> `set_ecdh_curve()`는 이름과 달리 OpenSSL 1.1.0 이후로는 지원 그룹 목록 자체를 해당 곡선 하나로 바꿔버린다. 그래서 TLS 1.3 `ClientHello`의 `supported_groups`와 `key_share`에 P-256만 실리게 된다.

포인트는 **sync/async 클라이언트 둘 다** 넘겨줘야 한다는 것. 하나만 넘기면 스트리밍이나 비동기 호출 경로에서는 여전히 기본 설정으로 붙는다. LLM을 호출하는 경로가 여러 군데라면 이 클라이언트 생성을 한 곳으로 모아두고, 각 경로가 같은 설정을 쓰는지 테스트로 묶어두는 게 좋다.

```python
def test_llm_client_uses_p256_only():
    ctx = build_ssl_context()
    assert ctx.minimum_version == ssl.TLSVersion.TLSv1_3
    assert ctx.verify_mode == ssl.CERT_REQUIRED
    # 실제 그룹 협상 결과는 통합 테스트에서 연결 후 확인
```

### 3. 다른 환경에서는?

같은 네트워크 경로를 쓰는 다른 서비스도 똑같이 겪을 수 있어서, 주요 환경별 설정도 정리해뒀다. 대부분 한 줄이다.

| 환경 | 설정 |
|------|------|
| Python (`ssl`) | `ctx.set_ecdh_curve("prime256v1")` |
| Java | `-Djdk.tls.namedGroups=secp256r1` |
| Node.js | `tls.connect({ ecdhCurve: 'P-256' })` / `https.Agent({ ecdhCurve: 'P-256' })` |
| Go | `tls.Config{ CurvePreferences: []tls.CurveID{tls.CurveP256} }` |
| curl | `curl --curves P-256 https://...` |
| 소스 수정 불가 (OpenSSL 사용 프로그램) | `openssl.cnf`의 `system_default_sect`에 `Groups = P-256` |

마지막 방법은 시스템 전체에 영향이 가니까, 가능하면 `OPENSSL_CONF` 환경변수로 해당 프로세스에만 별도 설정 파일을 물려주는 게 낫다.

## 결과

| 항목 | 조치 전 | 조치 후 |
|------|------|------|
| LLM 서버 연결 성공률 | 25~53% | **100%** |
| 연결 원인의 사용자 오류율 (추정) | 10~42% | **0%** |
| 재시도로 늘어난 응답 대기 | 최대 약 3~4초 | 없음 |
| TLS 버전 / 인증서 검증 | TLS 1.3 / 검증 | TLS 1.3 / 검증 (유지) |
| 네트워크 · 인프라 변경 | — | 없음 |

사용자 오류율은 직접 센 값이 아니라, 측정한 연결 성공률 `p`를 재시도 구조에 대입해서 계산한 추정치다. 3번 연속 실패해야 오류가 뜨니까 `(1 - p)³`이다.

- p = 0.25 → 0.75³ ≈ **42%**
- p = 0.53 → 0.47³ ≈ **10%**

성공률이 절반 언저리여도 재시도 덕에 체감은 "가끔 안 되네" 정도였을 텐데, 그게 오히려 원인 파악을 늦추는 요인이었던 것 같다.

## 정리 및 회고

- **"간헐적"인 HTTPS 끊김은 핸드셰이크를 의심해볼 만하다.** 특히 인증서 오류가 아니라 그냥 연결이 리셋되는 경우.
- **변수를 하나씩 고정해서 반복 측정하면 금방 갈린다.** 이번엔 그룹별로 10회 남짓씩만 돌려봐도 0% vs 100%로 너무 명확하게 나왔음. 30분이면 판별 가능하다.
- **OpenSSL 기본값은 계속 바뀐다.** 베이스 이미지만 올렸을 뿐인데 OpenSSL이 3.5가 되면서 PQ 하이브리드가 기본으로 켜지는 식이다. 앞으로 이런 미들박스 호환성 이슈는 더 자주 볼 것 같다.
- **우회는 하되 보안 수준은 건드리지 않는다.** 인증서 검증 끄기, TLS 1.2로 내리기 같은 건 당장은 편해도 나중에 반드시 사고가 난다. 이번처럼 되돌릴 수 있는 설정 하나로 만드는 게 맞다고 생각함.

근본적으로는 네트워크 장비 쪽에서 X25519 계열을 통과시키도록 고쳐지는 게 맞고, 그때는 환경변수 하나만 비우면 다시 기본값으로 돌아간다. 남은 일은 같은 네트워크를 타는 다른 서비스들의 외부 API 호출도 같은 방법으로 점검해보는 것.
