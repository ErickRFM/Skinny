export interface CopilotProvider {
  complete(prompt: string): Promise<string>;
}

export class MockCopilotProvider implements CopilotProvider {
  async complete(prompt: string) {
    const symbol = prompt.match(/Symbol ([A-Z/]+)/)?.[1] ?? 'Market';
    return `${symbol} mantiene condiciones activas. Momentum y riesgo deben interpretarse como probabilidades; la exposicion sugerida se mantiene disciplinada hasta confirmar liquidez y volatilidad.`;
  }
}

export class OpenAiCopilotProvider implements CopilotProvider {
  constructor(
    private readonly apiKey: string,
    private readonly model = process.env.OPENAI_MODEL ?? 'gpt-5-mini'
  ) {}

  async complete(prompt: string) {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: this.model,
        instructions: 'You are a cautious institutional quant copilot. Do not provide financial advice. Explain probabilities, risk, and uncertainty in concise Spanish.',
        input: prompt,
        max_output_tokens: 220,
        store: false
      })
    });
    if (!response.ok) throw new Error(`OpenAI response failed: ${response.status}`);
    const data = await response.json() as { output_text?: string; output?: Array<{ content?: Array<{ text?: string }> }> };
    return data.output_text ?? data.output?.flatMap((item) => item.content ?? []).map((content) => content.text).filter(Boolean).join('\n') ?? '';
  }
}

export class OllamaCopilotProvider implements CopilotProvider {
  constructor(private readonly url = process.env.OLLAMA_URL ?? 'http://localhost:11434') {}

  async complete(prompt: string) {
    const response = await fetch(`${this.url}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: process.env.OLLAMA_MODEL ?? 'llama3.1', prompt, stream: false })
    });
    if (!response.ok) throw new Error(`Ollama response failed: ${response.status}`);
    const data = await response.json() as { response?: string };
    return data.response ?? '';
  }
}

export function createCopilotProvider(): CopilotProvider {
  const provider = process.env.AI_COPILOT_PROVIDER ?? 'mock';
  if (provider === 'openai' && process.env.OPENAI_API_KEY) return new OpenAiCopilotProvider(process.env.OPENAI_API_KEY);
  if (provider === 'ollama') return new OllamaCopilotProvider();
  return new MockCopilotProvider();
}
