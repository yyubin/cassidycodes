import { TILPost } from '@/types';

export const tilPosts: TILPost[] = [
    {
        id: "0",
        title: "CodeRabbit AI로 코드리뷰 받기",
        subtitle: "JPA 상속 처리 리팩토링 및 리뷰 회고록",
        date: "2025-08-25T16:28:00",
        tags: ['jinx', 'CodeRabbit', '코드리뷰', '리팩토링'],
        slug: "jinx-coderabbit-ai-reveiw",
        contentPath: '/content/til/jinx-coderabbit-ai-review.md'
    }, 
    {
        id: "1",
        title: "직접 만든 오픈소스로 DDL 자동 생성하기",
        subtitle: "Jinx 직접 사용해본 후기",
        date: "2025-10-24T16:28:00",
        tags: ['jinx', 'ddl', '마이그레이션', '오픈소스'],
        slug: "jinx-user-review",
        contentPath: '/content/til/jinx-user-review.md'
    },           
    {
        id: "2",
        title: "헷갈리던 Rust 메모리 구조, 예제 중심으로 다시 보기",
        subtitle: "문법보단 동작 원리를 파악하려고 노력해봤습니다",
        date: "2025-11-14T16:28:00",
        tags: ['Rust', 'Ownership', 'SmartPointers', 'Lifetime', 'RcArc'],
        slug: "memory-management-wonership-in-rust",
        contentPath: '/content/til/memory-management-wonership-in-rust.md'
    },
    {
        id: "3",
        title: "Go의 netpollor 소스코드 뜯어보기",
        subtitle: "Go가 tail latency에서 압도적으로 좋은 이유",
        date: "2025-11-18T23:48:00",
        tags: ['Go', 'Goroutine', 'netpollor'],
        slug: "go-netpollor",
        contentPath: '/content/til/go-netpoller.md'
    },
    {
        id: "4",
        title: "Jinx Gradle Plugin 배포 작업 일지",
        subtitle: "Jinx Gradle Plugin을 Gradle Plugin Portal에 게시하기",
        date: "2025-12-04T18:45:00",
        tags: ['Gradle', 'plugin', 'jinx'],
        slug: "jinx-gradle-plugin-publish",
        contentPath: '/content/til/jinx-gradle-plugin-publish.md'
    },
    {
        id: "5",
        title: "JVM 컴파일 패러다임의 진화: JIT, AOT, GraalVM, Leyden까지",
        subtitle: "클라우드 네이티브 시대가 자바 컴파일러를 다시 설계하게 된 이유",
        date: "2025-08-12T16:28:00",
        tags: ['JVM', 'JIT', 'GraalVM', 'compiler', 'JAVA'],
        slug: "java-compiler-jit-aot-graal",
        contentPath: '/content/til/java-compiler-jit-aot-graal.md'
    },    
    {
        id: "6",
        title: "OpenJDK 소스 직접 빌드해보기",
        subtitle: "OpenJDK 소스 구조 분석 및 컴파일 과정에서 마주친 빌드 이슈와 JVM 내부 모듈의 역할 정리",
        date: "2025-08-12T16:28:00",
        tags: ['JDK', 'OpenJDK', 'JVM'],
        slug: "open-jdk-build",
        contentPath: '/content/til/open-jdk-build.md'
    }, 
    {
        id: "7",
        title: "Jinx Gradle Plugin approved",
        subtitle: "Gradle Plugin Publish 할 때 권고사항",
        date: "2025-12-10T21:24:00",
        tags: ['Gradle', 'plugin', 'jinx'],
        slug: "gradle-plugin-approved",
        contentPath: '/content/til/gradle-plugin-approved.md'
    },    
    {
        id: "8",
        title: "Spring Kafka Deprecated API 정리",
        subtitle: "Spring 4+ 에서의 kafka 설정 트러블슈팅",
        date: "2025-12-12T01:54:00",
        tags: ['spring', 'kafka'],
        slug: "spring-kafka-deprecated-api",
        contentPath: '/content/til/spring-kafka-deprecated-api.md'
    },      
    {
        id: "9",
        title: "Jinx SQL 생성 순서 트러블슈팅",
        subtitle: "리네임은 없지만, 리네임 문제이긴 합니다.",
        date: "2026-01-11T07:01:00",
        tags: ['jinx', '트러블슈팅'],
        slug: "jinx-troubleshooting-sql-generation-order",
        contentPath: '/content/til/jinx-troubleshooting-sql-generation-order.md'
    },  
    {
        id: "10",
        title: "완벽하지 않은 추천 시스템을 만들며 배운 것들",
        subtitle: "BookVoyage 개인 프로젝트 추천모듈 설계와 한계 정리",
        date: "2026-01-12T08:43:00",
        tags: ['bookvoyage', '추천시스템', 'Neo4j', 'Elasticsearch'],
        slug: "bookvoyage-recommendation-system-v1",
        contentPath: '/content/til/bookvoyage-recommendation-system-v1.md'
    },    
    {
        id: "11",
        title: "neo4j 웨비나 후기: The Power of Knowledge Graphs for GenAI",
        subtitle: "neo4j 웨비나와 개인 프로젝트 경험을 통해 정리한 생각",
        date: "2026-01-13T14:11:00",
        tags: ['neo4j', 'AI', 'DB'],
        slug: "neo4j-webinar-review-genai",
        contentPath: "/content/til/neo4j-webinar-review-genai.md"
    },   
    {
        id: "12",
        title: "정신은 없지만 Tokio 정리는 하고 싶어서 쓰는 Rust Async 핵심 요약",
        subtitle: "정신은 없지만 재미는 있음",
        date: "2026-03-11T03:57:11",
        tags: ['Rust', 'Tokio', 'Async', 'Future'],
        slug: "rust-future-tokio",
        contentPath: "/content/til/rust-future-tokio.md"
    },
    {
        id: "13",
        title: "LLM API 호출이 간헐적으로 끊길 때: TLS 키 교환 그룹을 P-256으로 고정하기",
        subtitle: "X25519 계열 핸드셰이크를 통과시키지 못하는 네트워크 경로 트러블슈팅",
        date: "2026-11-28T12:00:00",
        tags: ['TLS', 'OpenSSL', 'Network', 'Troubleshooting', 'Python'],
        slug: "tls-handshake-p256",
        contentPath: "/content/til/tls-handshake-p256.md"
    },
    {
        id: "14",
        title: "모델이 tool call마다 처음부터 다시 생각하던 이유",
        subtitle: "langchain-openai 스트리밍에서 encrypted reasoning이 빠지던 버그와 에이전트 지연 분석",
        date: "2026-11-28T13:00:00",
        tags: ['LangChain', 'LangGraph', 'LLM', 'Agent', 'Troubleshooting'],
        slug: "langchain-openai-encrypted-reasoning",
        contentPath: "/content/til/langchain-openai-encrypted-reasoning.md"
    },
    {
        id: "15",
        title: "성능 하네스 만들기: 1.7초 목록 쿼리를 50ms로, 그리고 풀링 다시 정리",
        subtitle: "쿼리 병목 추적부터 스레드 풀·커넥션 풀 상한 규칙까지",
        date: "2026-11-28T14:00:00",
        tags: ['Performance', 'MSSQL', 'SQL', 'FastAPI', 'ConnectionPool', 'ThreadPool'],
        slug: "performance-harness-query-and-pooling",
        contentPath: "/content/til/performance-harness-query-and-pooling.md"
    },
    {
        id: "16",
        title: "에이전트 응답 줄이기 — 조회 병렬화부터 투기적 실행까지",
        subtitle: "429.1초에서 179.3초로 줄인 과정과 미리 생성의 적중·대기 시간",
        date: "2026-12-11T22:34:26",
        tags: ['LLM', 'Agent', 'LLMCompiler', 'Performance'],
        slug: "agent-speculative-execution",
        contentPath: "/content/til/agent-speculative-execution.md"
    }
];
