const Groq = require('groq-sdk');

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL   = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

const isKeySet = GROQ_API_KEY && !GROQ_API_KEY.includes('your-groq');

let groq = null;

if (isKeySet) {
  groq = new Groq({ apiKey: GROQ_API_KEY });
  console.log('✅ Groq AI initialized with model:', GROQ_MODEL);
} else {
  console.warn('⚠️  GROQ_API_KEY is not set. Using mock responses.');
}

const buildSystemPrompt = (chatbotName, chatCategory) => {
  const name = chatbotName || 'Nova';
  const toneMap = {
    casual:       `You are a friendly and conversational assistant named ${name}. Keep replies warm, helpful, and easy to understand.`,
    professional: `You are a professional assistant named ${name}. Be concise, accurate, and formal in your responses.`,
    creative:     `You are a creative and imaginative assistant named ${name}. Feel free to use vivid language, storytelling, and original ideas.`,
  };
  return toneMap[chatCategory] || toneMap.casual;
};

const MOCK_RESPONSES = [
  "I'm in demo mode — add your Groq API key to backend/.env to enable real AI responses!",
  "Demo mode active. Set GROQ_API_KEY in your .env file to get real responses.",
];
let mockIndex = 0;

const getChatCompletion = async (history, chatbotName, chatCategory) => {
  if (!groq) {
    const content = MOCK_RESPONSES[mockIndex % MOCK_RESPONSES.length];
    mockIndex++;
    return { content, tokenUsage: { prompt: 0, completion: 0, total: 0 } };
  }

  try {
    const systemPrompt = buildSystemPrompt(chatbotName, chatCategory);

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.map(({ role, content }) => ({
        role: role === 'assistant' ? 'assistant' : 'user',
        content,
      })),
    ];

    const response = await groq.chat.completions.create({
      model:       GROQ_MODEL,
      messages,
      temperature: 0.7,
      max_tokens:  1024,
    });

    const content = response.choices[0].message.content.trim();
    const usage   = response.usage;

    return {
      content,
      tokenUsage: {
        prompt:     usage?.prompt_tokens     || 0,
        completion: usage?.completion_tokens || 0,
        total:      usage?.total_tokens      || 0,
      },
    };

  } catch (error) {
    const msg = error?.status === 429
      ? 'Rate limit reached. Please wait a moment and try again.'
      : error?.status === 401
      ? 'Invalid Groq API key. Check GROQ_API_KEY in backend/.env.'
      : `AI error: ${error.message}`;
    throw new Error(msg);
  }
};

module.exports = { getChatCompletion };
