// API client for backend communication

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export class APIError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: any
  ) {
    super(message);
    this.name = 'APIError';
  }
}

async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new APIError(
        data.message || 'API request failed',
        response.status,
        data.details
      );
    }

    return data;
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    throw new APIError(
      error instanceof Error ? error.message : 'Network error',
      0
    );
  }
}

// Test endpoints (Phase 1)
export const api = {
  // Health check
  health: () => fetchAPI<{ status: string; version: string; timestamp: string }>('/health'),

  // Parse intent (Agent 1)
  parseIntent: (data: { user_message: string; badges: any[] }) =>
    fetchAPI('/test/parse-intent', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Resolve chart type
  resolveChart: (data: { data_intent: string; chart_type_hint?: string; x_axis_intent?: string; y_axis_intent?: string }) =>
    fetchAPI('/test/resolve-chart', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Resolve theme
  resolveTheme: (themeName: string) =>
    fetchAPI(`/test/resolve-theme/${themeName}`),

  // List chart types
  listCharts: () =>
    fetchAPI<{ chart_types: string[] }>('/charts'),

  // List themes
  listThemes: () =>
    fetchAPI<{ themes: string[] }>('/themes'),
};
