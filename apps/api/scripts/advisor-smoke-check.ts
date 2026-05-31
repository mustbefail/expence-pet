/**
 * Advisor JSON-content live smoke check — NOT part of `npm test`.
 * Usage: npm run check:advisor   (tsx --env-file=.env)
 * Sends a synthetic predicted purchase to the DeepSeek advisor model and asserts
 * the response content is valid JSON with adviceText + verdict.
 * Data is synthetic (no client/PII data — NDA-safe).
 */
import OpenAI from 'openai';

const apiKey = process.env.DEEPSEEK_API_KEY;
const baseURL = process.env.DEEPSEEK_BASE_URL ?? 'https://api.deepseek.com';
const model = process.env.DEEPSEEK_ADVISOR_MODEL ?? 'deepseek-v4-pro';

if (!apiKey) throw new Error('DEEPSEEK_API_KEY not set (run via --env-file=.env)');

const openai = new OpenAI({ apiKey, baseURL });

const VALID_VERDICTS = new Set(['CAUTION', 'OK']);

async function main() {
  const completion = await openai.chat.completions.create({
    model,
    max_tokens: 1024,
    messages: [
      {
        role: 'system',
        content:
          'Ти нейтральний AI-асистент. Ти чоловічого роду. Відповідай ТІЛЬКИ українською мовою. Ти оцінюєш МОЖЛИВУ майбутню покупку з урахуванням звичок і бюджету користувача. Відповідай ВИКЛЮЧНО валідним JSON без markdown і без пояснень навколо, рівно у форматі {"adviceText": "коротка порада 1-2 речення", "verdict": "CAUTION"|"OK"}. verdict = CAUTION якщо покупка ризикована або імпульсивна, OK якщо розумна. Текст adviceText — українською, залишайся в характері своєї особистості.',
      },
      {
        role: 'user',
        content: 'Планована покупка: 100 UAH, категорія "кава", опис: "щоденна кава".',
      },
    ],
  });

  const raw = completion.choices[0]?.message.content ?? '';
  if (!raw) {
    console.error('FAIL: empty content in response');
    process.exit(1);
  }

  const stripped = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsed: { adviceText?: string; verdict?: string };
  try {
    parsed = JSON.parse(stripped) as { adviceText?: string; verdict?: string };
  } catch {
    console.error('FAIL: could not parse JSON from content:', raw);
    process.exit(1);
  }

  if (!parsed.adviceText || parsed.adviceText.length === 0) {
    console.error('FAIL: adviceText is empty');
    process.exit(1);
  }
  if (!parsed.verdict || !VALID_VERDICTS.has(parsed.verdict)) {
    console.error('FAIL: verdict not in {CAUTION, OK}:', parsed.verdict);
    process.exit(1);
  }

  console.info('PASS: verdict=%s adviceText=%s', parsed.verdict, parsed.adviceText);
}

main().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
