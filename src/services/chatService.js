/**
 * NeuroChat AI — mock chat service.
 *
 * Everything the UI needs from the "AI" lives here, so wiring up a MERN backend
 * means replacing `generateResponse` (and optionally `streamText`) with real calls:
 *
 *   const res = await fetch(`${API_BASE_URL}/chat`, {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
 *     body: JSON.stringify({ prompt, model, conversationId }),
 *     signal,
 *   });
 *   return res.json(); // { content, engine, responseType, suggestions }
 */
import { QUICK_ACTIONS } from '../utils/constants';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const F = '```';

function abortError() {
  const e = new Error('Aborted');
  e.name = 'AbortError';
  return e;
}

export function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(abortError());
    const t = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(t);
        reject(abortError());
      },
      { once: true },
    );
  });
}

/* ------------------------------------------------------------------ */
/* Intent detection (the "NLP" side)                                  */
/* ------------------------------------------------------------------ */

const INTENTS = [
  ['greeting', /^(hi|hello|hey|yo|hiya|good (morning|afternoon|evening)|namaste|hola)\b/i],
  ['thanks', /\b(thanks|thank you|thx|appreciate it)\b/i],
  ['identity', /\b(who are you|what are you|your name|what can you do|what can you help)\b/i],
  ['time', /\b(what time|current time|today'?s date|what day is)\b/i],
  ['code', /\b(code|function|bug|debug|javascript|typescript|python|react|api|script|component|regex|sql|algorithm|java|css|html)\b/i],
  ['summarize', /\b(summari[sz]e|tl;?dr|key points|condense|recap)\b/i],
  ['write', /\b(write|draft|compose|email|post|blog|essay|caption|cover letter|content|tweet)\b/i],
  ['problem', /\b(solve|step by step|calculate|how long|how many|how much|equation|math|percent)\b/i],
  ['explain', /\b(explain|what is|what are|how does|how do|why does|why do|meaning of|difference between|teach me)\b/i],
];

const INTENT_LABELS = {
  code: 'code_generation',
  summarize: 'text_summarization',
  write: 'content_creation',
  problem: 'problem_solving',
  explain: 'concept_explanation',
  general: 'open_conversation',
};

export function detectIntent(text = '') {
  const found = INTENTS.find(([, re]) => re.test(text));
  return found ? found[0] : 'general';
}

/** Decides which engine answers. `auto` routes simple intents to NLP and open tasks to the LLM. */
export function resolveEngine(model, prompt = '') {
  if (model === 'llm' || model === 'nlp') return model;
  const intent = detectIntent(prompt);
  if (['greeting', 'thanks', 'identity', 'time'].includes(intent)) return 'nlp';
  if (intent === 'general' && prompt.trim().split(/\s+/).length <= 3) return 'nlp';
  return 'llm';
}

/* ------------------------------------------------------------------ */
/* Titles & follow-ups                                                 */
/* ------------------------------------------------------------------ */

const QUICK_TITLES = {
  code: 'Debounce function in JavaScript',
  explain: 'How neural networks learn',
  summarize: 'Remote work article summary',
  write: 'AI app launch LinkedIn post',
  problem: 'Train speed word problem',
  general: 'What NeuroChat can do',
};

export function generateTitle(prompt = '') {
  const quick = QUICK_ACTIONS.find((q) => q.prompt === prompt);
  if (quick) return QUICK_TITLES[quick.id];
  const clean = prompt.replace(/\s+/g, ' ').replace(/[?.!]+$/, '').trim();
  if (!clean) return 'New chat';
  const words = clean.split(' ').slice(0, 7).join(' ');
  const title = words.length > 42 ? `${words.slice(0, 40)}…` : words;
  return title.charAt(0).toUpperCase() + title.slice(1);
}

const SUGGESTIONS = {
  code: ['Add TypeScript types to this', 'Write unit tests for it', 'How would I throttle instead?'],
  explain: ['Give me a real-world example', 'Explain it like I’m 10', 'What are common misconceptions?'],
  summarize: ['Turn this into a tweet', 'What are the counter-arguments?', 'Make it even shorter'],
  write: ['Make it more casual', 'Shorten it to 50 words', 'Write three headline options'],
  problem: ['Show another way to solve it', 'Give me a similar practice problem', 'Explain the formula used'],
  general: ['Help me plan my week', 'Teach me something new', 'Write a short poem about AI'],
  greeting: ['What can you do?', 'Help me write some code', 'Explain a concept simply'],
  thanks: ['Start a new topic', 'Summarize our conversation', 'Give me a fun fact'],
  identity: ['What is the difference between LLM and NLP?', 'Write a Python script', 'Summarize an article'],
  time: ['Plan my day', 'Set a study schedule', 'What can you do?'],
};

/* ------------------------------------------------------------------ */
/* Response builders                                                   */
/* ------------------------------------------------------------------ */

const topicOf = (prompt) => {
  const t = prompt
    .replace(/^(please\s+)?(can you\s+)?(explain|what is|what are|how does|how do|tell me about|teach me|describe)\s+/i, '')
    .replace(/[?.!]+$/, '')
    .trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : 'This topic';
};

const CANNED = {
  code: `Here's a clean, reusable **debounce** utility — ideal for search inputs, resize handlers, and autosave.

${F}javascript
/**
 * Delays invoking \`fn\` until \`wait\` ms have passed since the last call.
 * @param {Function} fn
 * @param {number} wait
 */
export function debounce(fn, wait = 300) {
  let timer;

  function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  }

  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

// Usage
const onSearch = debounce((query) => {
  console.log('Searching for:', query);
}, 400);

input.addEventListener('input', (e) => onSearch(e.target.value));
${F}

### How it works

1. **Closure** — \`timer\` lives between calls, so every invocation shares it.
2. **Reset** — each call clears the pending timeout and schedules a new one.
3. **Context** — \`fn.apply(this, args)\` preserves \`this\` and the original arguments.
4. **Cancel** — \`debounced.cancel()\` lets you abort a pending call (e.g. on unmount).

| Scenario | Suggested wait |
|---|---|
| Search-as-you-type | 300–500 ms |
| Window resize | 150–250 ms |
| Autosave | 1000+ ms |

> **Tip:** In React, wrap it in \`useMemo\` so the debounced function isn't recreated on every render.`,

  explain: `## How neural networks learn

**In one sentence:** a neural network learns by making a guess, measuring how wrong it was, and nudging millions of tiny settings to be a little less wrong next time.

### The analogy: tuning a giant mixing desk 🎛️

Imagine a sound engineer facing a desk with thousands of knobs. A song plays, and a judge scores how good it sounds.

- The **knobs** are the network's *weights*.
- The **judge's score** is the *loss* — a number for how wrong the output is.
- After each song, the engineer figures out which knobs made it worse and turns each one slightly. That's *gradient descent*.

Repeat this over millions of songs and the desk ends up tuned remarkably well.

### The learning loop

1. **Forward pass** — input flows through layers of neurons to produce a prediction.
2. **Loss** — compare the prediction with the correct answer.
3. **Backpropagation** — work backwards to see how much each weight contributed to the error.
4. **Update** — adjust every weight a small step in the direction that reduces the error.

| Term | Plain-English meaning |
|---|---|
| Weight | How strongly one neuron influences the next |
| Learning rate | How big each adjustment step is |
| Epoch | One full pass through the training data |
| Overfitting | Memorising examples instead of learning patterns |

> The magic isn't in any single neuron — it's in many simple adjustments adding up to complex behaviour.`,

  summarize: `### TL;DR
Remote work is here to stay: it boosts productivity and flexibility, but it strains collaboration and culture — so **hybrid models** are becoming the default compromise.

### Key points

- **Permanent shift** — remote work has moved from an emergency measure to a lasting part of employment.
- **Employer benefits** — higher reported productivity and access to a wider talent pool.
- **Employee benefits** — flexibility and no daily commute.
- **Open challenges** — collaboration, onboarding new hires, and sustaining company culture.
- **Emerging answer** — hybrid arrangements that blend in-office and remote time.

| Perspective | Upside | Downside |
|---|---|---|
| Company | Productivity, talent reach | Culture, onboarding |
| Employee | Flexibility, no commute | Isolation, weaker collaboration |`,

  write: `Here's a polished LinkedIn post you can adapt:

---

🚀 **Big news: [App Name] is officially live!**

Over the past year, our team asked a simple question: *what if your tools actually understood how you work?*

Today we're launching **[App Name]**, an AI-powered productivity app that helps you:

- ✅ Turn messy notes into clear action items
- ✅ Prioritise your day automatically
- ✅ Draft emails and summaries in seconds

Early users are saving **5+ hours every week** — and we're just getting started.

A huge thank-you to our beta testers, our incredible team, and everyone who shared feedback along the way. 🙏

👉 Try it free today: [link]

I'd love to hear what you think — drop a comment or send me a message.

#AI #Productivity #ProductLaunch #Startup

---

**Want a different tone?** I can make it more casual, more technical, or shorter for X/Twitter.`,

  problem: `Let's solve it step by step.

### 1. Find the original speed
Speed = distance ÷ time, so **300 km ÷ 2.5 h = 120 km/h**

### 2. Increase the speed by 20%
120 × 1.20 = **144 km/h**

### 3. Find the new travel time
300 km ÷ 144 km/h ≈ **2.083 hours**

### 4. Convert to hours and minutes
0.083 h × 60 ≈ 5 minutes → **2 hours 5 minutes**

| | Speed | Time |
|---|---|---|
| Original | 120 km/h | 2 h 30 min |
| New (+20%) | 144 km/h | **2 h 5 min** |

✅ **Answer:** the trip takes about **2 hours 5 minutes**, saving roughly **25 minutes**.

> Notice that a 20% speed increase does **not** cut time by 20% — time falls by 1 − 1/1.2 ≈ 16.7%.`,

  general: `Great question! Here are some things I'm especially good at:

### 💻 Coding
Write, explain, and debug code in JavaScript, Python, SQL, and more — plus code reviews and refactors.

### 📚 Learning
Break down complex topics with analogies, build study plans, and quiz you to check understanding.

### ✍️ Writing
Draft emails, blog posts, résumés, and social posts — or polish something you've already written.

### 🧠 Thinking
Brainstorm ideas, compare options, and solve problems step by step.

### ⚡ Everyday tasks
Summarise articles, plan trips, create checklists, and answer quick questions.

**How I work:** in **Auto** mode I route simple, intent-driven requests to a fast **NLP** engine and open-ended tasks to a generative **LLM**. You can pick a model manually from the selector anytime.

What would you like to try first?`,
};

function buildLlm(intent, prompt) {
  const quick = QUICK_ACTIONS.find((q) => q.prompt === prompt);
  if (quick) return CANNED[quick.id];

  switch (intent) {
    case 'code':
      if (/python/i.test(prompt)) {
        return `Here's a clean Python starting point for your request:

${F}python
from collections import Counter
import re


def top_words(text: str, n: int = 5) -> list[tuple[str, int]]:
    """Return the n most common words in text."""
    words = re.findall(r"[a-z']+", text.lower())
    return Counter(words).most_common(n)


if __name__ == "__main__":
    sample = "the quick brown fox jumps over the lazy dog the end"
    print(top_words(sample, 3))  # [('the', 3), ('quick', 1), ('brown', 1)]
${F}

### Notes
- **Type hints** make the function self-documenting.
- \`Counter.most_common\` handles sorting for you.
- Wrap the logic in a function so it's easy to test.

Share your actual code or error message and I'll tailor this precisely.`;
      }
      return `Here's a solid, production-style pattern related to your request — a fetch helper with retries and timeouts:

${F}javascript
export async function fetchWithRetry(url, { retries = 3, timeout = 8000, ...options } = {}) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(url, { ...options, signal: controller.signal });
      if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
      return await res.json();
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 2 ** attempt * 300)); // exponential backoff
    } finally {
      clearTimeout(timer);
    }
  }
}
${F}

**Why this helps**
- Retries transient failures with **exponential backoff**.
- Times out hung requests with \`AbortController\`.
- Throws a clear error after the final attempt.

Paste your code or error and I'll debug it line by line.`;

    case 'explain': {
      const topic = topicOf(prompt);
      return `## Understanding ${topic}

**In short:** the easiest way to understand ${topic.toLowerCase()} is to look at *what problem it solves*, *how it works*, and *where you'll meet it*.

### 1. The core idea
At its heart, ${topic.toLowerCase()} is about turning something complex into a set of simpler, predictable pieces that work together.

### 2. How it works
1. **Inputs** — it starts from some information or conditions.
2. **Process** — a set of rules or mechanisms transforms those inputs.
3. **Outputs** — the result is something useful or observable.

### 3. An everyday analogy
Think of a recipe: ingredients (inputs), steps (process), and the finished dish (output). Change any part and the result changes too.

| Aspect | What to remember |
|---|---|
| Purpose | Why it exists |
| Mechanism | The steps that make it work |
| Example | Where you see it in real life |

Want me to go deeper, add a diagram-style breakdown, or give real-world examples?`;
    }

    case 'summarize': {
      const body = prompt.includes(':') ? prompt.slice(prompt.indexOf(':') + 1) : prompt;
      const sentences = body.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 12);
      if (sentences.length < 2) {
        return `I'd be happy to summarise that! Paste the full text (or attach a document) and I'll return:\n\n- a one-line **TL;DR**\n- **3–5 key points**\n- any **action items** or open questions`;
      }
      return `### TL;DR\n${sentences[0]}\n\n### Key points\n${sentences
        .slice(0, 6)
        .map((s) => `- ${s}`)
        .join('\n')}\n\n_Condensed from ${sentences.length} sentences._`;
    }

    case 'write':
      return `Here's a polished draft you can adapt:

---

**Subject:** ${generateTitle(prompt)}

Hi [Name],

I hope you're doing well. I wanted to reach out regarding **${prompt.replace(/^(please\s+)?(write|draft|compose)\s+(me\s+)?(an?\s+)?/i, '').replace(/[.?!]+$/, '')}**.

Here are the key points:

- **Context** — a brief line on why this matters now.
- **The ask** — what you need, stated clearly.
- **Next step** — a specific, easy action for the reader.

Thanks in advance — I'm happy to discuss further at your convenience.

Best regards,
[Your Name]

---

Tell me the audience and tone (formal, friendly, persuasive) and I'll refine it.`;

    case 'problem':
      return `Let's work through this methodically.

### Step 1 — Understand the problem
Identify what's **given** and what we need to **find**.

### Step 2 — Choose a strategy
Pick the relevant formula, break the problem into smaller parts, or work backwards from the goal.

### Step 3 — Solve
Carry out each step carefully, keeping track of units.

### Step 4 — Check
Plug the answer back in and ask: *does this make sense?*

Share the specific numbers or constraints and I'll walk through the full calculation with you.`;

    default:
      return `That's a great thing to explore. Here's how I'd approach it:

1. **Clarify the goal** — what outcome would make this a success for you?
2. **Gather context** — any constraints, preferences, or examples help a lot.
3. **Explore options** — I can outline a few approaches with trade-offs.
4. **Decide & act** — we pick one and turn it into concrete next steps.

Tell me a bit more about what you have in mind, and I'll give you a tailored answer.`;
  }
}

function buildNlp(intent, prompt) {
  const now = new Date();
  switch (intent) {
    case 'greeting':
      return 'Hello! 👋 I’m **NeuroChat AI**. What would you like to work on today — code, writing, learning, or something else?';
    case 'thanks':
      return 'You’re welcome! Happy to help anytime. Is there anything else you’d like to explore?';
    case 'identity':
      return `I’m **NeuroChat AI**, a hybrid assistant.\n\n- **NLP engine** — fast, intent-based answers for clear, simple requests.\n- **LLM engine** — generative, long-form answers for open-ended tasks.\n\nIn **Auto** mode I choose the best engine for each message.`;
    case 'time':
      return `It’s currently **${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}** on **${now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}** (your local time).`;
    default: {
      const label = INTENT_LABELS[intent] || INTENT_LABELS.general;
      const confidence = (0.86 + Math.random() * 0.12).toFixed(2);
      const lang = (prompt.match(/\b(javascript|typescript|python|react|sql|java|css|html)\b/i) || [])[0];
      const quickAnswers = {
        code: 'I can generate, explain, and debug code. Describe the input, expected output, and language.',
        summarize: 'I’ll condense the text into a TL;DR and key points. Paste or attach the content.',
        write: 'I’ll draft professional content. Specify audience, tone, and length for best results.',
        problem: 'I’ll break the problem into steps: givens → method → solution → check.',
        explain: 'I’ll explain the concept with a definition, how it works, and an example.',
        general: 'I’m ready to help. Tell me a bit more about what you need.',
      };
      return `**Intent detected:** \`${label}\` · confidence ${confidence}${lang ? `\n\n**Entity:** language → ${lang}` : ''}\n\n${quickAnswers[intent] || quickAnswers.general}\n\n> Switch to **LLM** or **Auto** for a full generated answer with examples.`;
    }
  }
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

const failedOnce = new Set();

/**
 * Generates a (mock) assistant response.
 * Include "/error" in a message to simulate a failure — the retry will succeed.
 */
export async function generateResponse({ prompt, model = 'auto', attachments = [], signal }) {
  const engine = resolveEngine(model, prompt);
  await wait(engine === 'nlp' ? 450 + Math.random() * 300 : 800 + Math.random() * 600, signal);

  if (/\/error\b/i.test(prompt) && !failedOnce.has(prompt)) {
    failedOnce.add(prompt);
    throw new Error('The model is temporarily unavailable (mock 503). Please try again.');
  }

  const intent = detectIntent(prompt);
  let content = engine === 'nlp' ? buildNlp(intent, prompt) : buildLlm(intent, prompt);

  if (attachments.length) {
    const list = attachments.map((f) => `**${f.name}**`).join(', ');
    content = `📎 I’ve received ${list}. _(File analysis is simulated in this frontend preview.)_\n\n${content}`;
  }

  return {
    content,
    engine,
    intent,
    responseType: engine === 'nlp' ? 'Intent-based response' : 'Generative response',
    suggestions: SUGGESTIONS[intent] || SUGGESTIONS.general,
  };
}

const SPEEDS = { slow: [30, 2], normal: [16, 3], fast: [8, 6] };

/** Simulates token streaming. Replace with an SSE / fetch-stream reader later. */
export async function streamText(text, onUpdate, { signal, speed = 'normal' } = {}) {
  const [delay, step] = SPEEDS[speed] || SPEEDS.normal;
  const tokens = text.match(/\s+|[^\s]+/g) || [];
  let out = '';
  for (let i = 0; i < tokens.length; i += step) {
    if (signal?.aborted) throw abortError();
    out += tokens.slice(i, i + step).join('');
    onUpdate(out);
    await wait(delay, signal);
  }
  return out;
}
