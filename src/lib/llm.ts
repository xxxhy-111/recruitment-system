const LLM_API_BASE = 'http://localhost:8000/api';

interface LLMMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

interface LLMApiResponse {
  success: boolean;
  content?: string;
  provider?: string;
  model?: string;
  retrieved_docs?: Array<{
    content: string;
    score: number;
    source: string;
  }>;
  error?: string;
}

interface ChatRole {
  id: string;
  name: string;
  description: string;
}

const llmApi = {
  chat: async (
    message: string,
    options: {
      useRag?: boolean;
      topK?: number;
      systemPrompt?: string;
      role?: string;
    } = {},
  ): Promise<LLMApiResponse> => {
    try {
      const response = await fetch(`${LLM_API_BASE}/llm/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          use_rag: options.useRag ?? true,
          top_k: options.topK ?? 5,
          system_prompt: options.systemPrompt ?? '',
          role: options.role ?? 'assistant',
        }),
      });
      return await response.json();
    } catch (error) {
      return {
        success: false,
        error: '无法连接到 LLM 服务，请确保后端已启动 (python main.py)',
      };
    }
  },

  chatStream: (
    message: string,
    options: {
      useRag?: boolean;
      topK?: number;
      systemPrompt?: string;
      role?: string;
    } = {},
    onToken: (token: string) => void,
    onDone: () => void,
    onError: (error: string) => void,
  ): (() => void) => {
    const controller = new AbortController();
    const EventSource = window.EventSource
      ? window.EventSource
      : null;

    // Use fetch with ReadableStream for SSE
    fetch(`${LLM_API_BASE}/llm/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        use_rag: options.useRag ?? true,
        top_k: options.topK ?? 5,
        system_prompt: options.systemPrompt ?? '',
        role: options.role ?? 'assistant',
      }),
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error('API request failed');
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        const read = () => {
          reader?.read().then(({ done, value }) => {
            if (done) {
              onDone();
              return;
            }
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.slice(6));
                  if (data.token) {
                    onToken(data.token);
                  } else if (data.error) {
                    onError(data.error);
                  } else if (data.done) {
                    onDone();
                  }
                } catch {
                  // Ignore parse errors for incomplete lines
                }
              }
            }
            read();
          });
        };
        read();
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          onError(error.message || '请求失败');
        }
      });

    return () => controller.abort();
  },

  clearHistory: async (): Promise<{ success: boolean }> => {
    try {
      const response = await fetch(`${LLM_API_BASE}/llm/clear`, { method: 'POST' });
      return await response.json();
    } catch {
      return { success: false };
    }
  },

  getRoles: async (): Promise<{ success: boolean; roles: ChatRole[] }> => {
    try {
      const response = await fetch(`${LLM_API_BASE}/llm/roles`);
      return await response.json();
    } catch {
      return { success: false, roles: [] };
    }
  },

  searchKnowledge: async (query: string, topK: number = 5) => {
    try {
      const response = await fetch(
        `${LLM_API_BASE}/llm/search?query=${encodeURIComponent(query)}&top_k=${topK}`,
      );
      return await response.json();
    } catch {
      return { success: false, results: [], count: 0 };
    }
  },

  // Knowledge base management
  knowledge: {
    upload: async (file: File): Promise<any> => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch(`${LLM_API_BASE}/knowledge/upload`, {
        method: 'POST',
        body: formData,
      });
      return await response.json();
    },

    addText: async (text: string, source: string): Promise<any> => {
      const response = await fetch(`${LLM_API_BASE}/knowledge/upload/text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, source }),
      });
      return await response.json();
    },

    list: async (): Promise<any> => {
      try {
        const response = await fetch(`${LLM_API_BASE}/knowledge/list`);
        return await response.json();
      } catch {
        return { success: false };
      }
    },

    delete: async (source: string): Promise<any> => {
      const response = await fetch(`${LLM_API_BASE}/knowledge/${encodeURIComponent(source)}`, {
        method: 'DELETE',
      });
      return await response.json();
    },

    stats: async (): Promise<any> => {
      try {
        const response = await fetch(`${LLM_API_BASE}/knowledge/stats`);
        return await response.json();
      } catch {
        return { success: false };
      }
    },
  },
};

export { llmApi };
export type { LLMMessage, ChatRole };
