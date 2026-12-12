import { uid } from './helpers';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const conv = (title, ago, pairs) => {
  const ts = Date.now() - ago;
  return {
    id: uid(),
    title,
    createdAt: ts,
    updatedAt: ts,
    messages: pairs.flatMap(([q, a, engine = 'llm']) => [
      { id: uid(), role: 'user', content: q, createdAt: ts },
      {
        id: uid(),
        role: 'assistant',
        content: a,
        engine,
        responseType: engine === 'nlp' ? 'Intent-based response' : 'Generative response',
        status: 'done',
        createdAt: ts,
      },
    ]),
  };
};

/** Demo history shown the first time a user signs in, so grouping is visible. */
export function createSeedConversations() {
  return [
    conv('React useEffect cleanup', 2 * HOUR, [
      [
        'When should I return a cleanup function from useEffect?',
        'Return a cleanup function whenever your effect **subscribes, schedules, or allocates** something:\n\n- event listeners → `removeEventListener`\n- timers → `clearTimeout` / `clearInterval`\n- sockets or observers → `disconnect()`\n\n```jsx\nuseEffect(() => {\n  const id = setInterval(tick, 1000);\n  return () => clearInterval(id);\n}, []);\n```',
      ],
    ]),
    conv('Follow-up email after interview', DAY + 3 * HOUR, [
      [
        'Draft a short thank-you email after a job interview.',
        '**Subject:** Thank you — Product Designer interview\n\nHi Priya,\n\nThank you for taking the time to speak with me today. I enjoyed learning about the team’s roadmap and I’m excited about the chance to contribute.\n\nBest regards,\nAlex',
      ],
    ]),
    conv('Big-O notation explained', 4 * DAY, [
      [
        'What is Big-O notation?',
        'Big-O describes **how an algorithm’s cost grows** as input size grows.\n\n| Notation | Example |\n|---|---|\n| O(1) | Array index lookup |\n| O(log n) | Binary search |\n| O(n) | Single loop |\n| O(n²) | Nested loops |',
      ],
    ]),
    conv('Hello', 12 * DAY, [['Hi there!', 'Hello! What would you like to work on today?', 'nlp']]),
  ];
}
