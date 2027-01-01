// Responses API가 주고받는 JSON 중 이 실습에 필요한 부분만 옮긴 타입이다.
// SDK 타입을 가져오지 않은 이유: 네트워크로 실제 오가는 구조를 직접 보기 위해서다.

export type ResponsesRequest = {
  model: string;
  input: string;
  max_output_tokens?: number;
  reasoning?: { effort: 'none' | 'low' | 'medium' | 'high' };
  store?: boolean;
};

export type Usage = {
  input_tokens: number;
  input_tokens_details: { cached_tokens: number };
  output_tokens: number;
  output_tokens_details: { reasoning_tokens: number };
  total_tokens: number;
};

export type OutputText = { type: 'output_text'; text: string };
export type OutputRefusal = { type: 'refusal'; refusal: string };

export type MessageItem = {
  type: 'message';
  id: string;
  role: 'assistant';
  content: (OutputText | OutputRefusal)[];
};
export type ReasoningItem = { type: 'reasoning'; id: string };

/** 실제 API에는 도구 호출 등 더 많은 item 종류가 있다. Phase 03에서 추가한다. */
export type OutputItem = MessageItem | ReasoningItem;

export type ResponsesBody = {
  id: string;
  model: string;
  status: 'completed' | 'failed' | 'in_progress' | 'cancelled' | 'queued' | 'incomplete';
  incomplete_details: { reason?: string } | null;
  output: OutputItem[];
  usage: Usage;
};

export type ApiErrorBody = {
  error: { message: string; type: string; param: string | null; code: string | null };
};
