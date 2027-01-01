# fixtures

Mock 실습과 테스트가 읽는 고정 데이터입니다.

## openai/responses

Responses API의 응답을 흉내 낸 JSON입니다. **실제 API가 반환한 응답을 저장한 것이 아닙니다.**

- 필드 구조: [공식 API reference](https://developers.openai.com/api/reference/resources/responses/methods/create)와 설치된 SDK(`openai@7.83.0`)의 타입에 맞춰 손으로 작성했습니다(2027-01-01 확인).
- 생략한 필드: `tools`, `store` 등 이번 실습에서 쓰지 않는 필드는 뺐습니다. 실제 응답에는 더 많은 필드가 있습니다.
- 텍스트와 토큰 수: 설명용 값입니다. 측정값이 아니므로 비용이나 성능의 근거로 쓰지 않습니다.
- 오류 메시지 문구: 실제 문구와 다를 수 있습니다. 코드는 `message`가 아니라 `type`과 `code`로 분기해야 합니다.

각 파일은 `{ "status": HTTP 상태 코드, "body": 응답 본문 }` 형식입니다.
