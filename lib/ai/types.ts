export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface StreamArgs {
  /** Phần system cố định (vai trò, quy tắc). */
  instructions: string;
  /** Ngữ cảnh lá số. */
  context: string;
  messages: ChatMessage[];
  maxTokens?: number;
}
