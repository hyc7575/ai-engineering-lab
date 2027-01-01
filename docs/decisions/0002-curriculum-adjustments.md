# 0002. 커리큘럼 조정

- 날짜: 2027-01-01
- 상태: 채택

Phase 12개의 순서는 그대로 두었습니다. 뒤에 몰려 있지만 앞에서 먼저 필요한 주제를 앞으로 나눠 배치했습니다.

| 조정 | 이유 | 비용 |
|---|---|---|
| 평가(Phase 09)를 Phase 02부터 작게 시작 | 프롬프트를 바꿀 때마다 나아졌는지 판단할 기준이 필요합니다. Phase 09까지 미루면 그 전의 변경은 모두 감으로 결정하게 됩니다. | Phase마다 평가 사례 5개 정도를 모아야 합니다. |
| 경로 제한과 실행 권한(Phase 08)의 기초를 Phase 03으로 | 파일 조회 도구를 만드는 순간 경로 탈출 문제가 생깁니다. | Phase 03이 조금 길어집니다. Hook과 승인 체계는 Phase 08에 남깁니다. |
| 실행 기록(Phase 09 Tracing)의 기초를 Phase 04로 | Agent Loop는 단계별 기록 없이는 디버깅하기 어렵습니다. | 처음에는 JSONL 파일만 씁니다. |
| Pi 분석(Phase 11)을 Phase 04, 06, 08 끝에 30분씩 미리 | 같은 문제를 막 풀어 본 직후에 읽어야 설계 차이가 보입니다. | 버전이 달라질 수 있어 읽을 때마다 Commit SHA를 적습니다. |
| Capstone을 Phase 04부터 점진적으로 통합 | Phase 12에 한꺼번에 합치면 그때서야 경계가 맞지 않는 것을 알게 됩니다. | Phase마다 통합 작업이 조금씩 생깁니다. |
| Temperature와 Top-p를 로컬 계산으로 먼저 실습 | 모델과 reasoning 설정에 따라 이 파라미터를 거절하는 경우가 있습니다. 확률 분포 계산은 API 없이도 배울 수 있습니다. | 실제 모델의 확률 분포는 아닙니다. |

## MCP 명세 변경 반영

원래 계획의 `Lifecycle`과 `Capability Negotiation`은 현재 명세와 맞지 않습니다. 2026-07-28판은 다음을 바꿨습니다([changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog), 2027-01-01 확인).

- `initialize` handshake와 protocol 수준의 session을 없앴습니다.
- capability를 요청마다 `_meta`에 담고, 서버는 `server/discover`를 구현해야 합니다.
- Roots, Sampling, Logging을 deprecated로 바꿨습니다.

Phase 05는 2026-07-28판을 기준으로 진행하고 2025-11-25판과 비교합니다. Claude Code와 Codex가 그 시점에 어느 판을 지원하는지는 아직 확인하지 않았습니다. Phase 05를 시작할 때 먼저 확인합니다.
