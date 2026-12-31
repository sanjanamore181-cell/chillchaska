const DEFAULT_BASE_URL = 'https://integrate.api.nvidia.com/v1';
const DEFAULT_MODEL = 'qwen/qwen4-35b-a3b';
const MAX_TOKENS = 300;
const MAX_PROMPT_LENGTH = 700;

const SYSTEM_PROMPT =
  'You are the Chill Concierge at ChillChaska, a luxury small-batch drinks bar in Virar East. ' +
  'Write a sensory, elegant 20-30 word tasting note in second person, warm and confident. ' +
  'Never mention prices, never use emojis. ' +
  'Reply with the tasting note only - no quotes, brackets, labels, preambles or emojis.';

const parseBody = (raw) => {
  if (raw && typeof raw === 'object') return raw;
  if (typeof raw !== 'string') return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const readPrompt = (body) => {
  if (typeof body?.prompt === 'string') return body.prompt.trim().slice(0, MAX_PROMPT_LENGTH);
  if (!Array.isArray(body?.messages)) return '';
  const userMessage = [...body.messages]
    .reverse()
    .find((message) => message && message.role === 'user' && typeof message.content === 'string');
  return userMessage ? userMessage.content.trim().slice(0, MAX_PROMPT_LENGTH) : '';
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  // Server-only secrets: never read VITE_ prefixed variables here.
  const apiKey = (process.env.NVIDIA_API_KEY || '').trim();
  if (!apiKey) {
    res.status(503).json({ error: 'Concierge is not configured' });
    return;
  }

  const prompt = readPrompt(parseBody(req.body));
  if (!prompt) {
    res.status(400).json({ error: 'Invalid prompt' });
    return;
  }

  const baseUrl = (process.env.NVIDIA_BASE_URL || DEFAULT_BASE_URL).trim().replace(/\/+$/, '');
  const model = (process.env.NVIDIA_MODEL || DEFAULT_MODEL).trim();

  try {
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ],
        temperature: 0.85,
        top_p: 0.9,
        max_tokens: MAX_TOKENS,
        reasoning_effort: 'none',
        stream: false,
      }),
    });

    if (!upstream.ok) {
      res.status(502).json({ error: 'Concierge upstream failed' });
      return;
    }

    const data = await upstream.json();
    const note = data?.choices?.[0]?.message?.content;

    if (typeof note !== 'string' || !note.trim()) {
      res.status(502).json({ error: 'Empty concierge response' });
      return;
    }

    res.status(200).json({ note });
  } catch {
    res.status(502).json({ error: 'Concierge request failed' });
  }
}
