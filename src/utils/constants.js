// Predefined prompts sent by the welcome-screen quick-action cards.
export const QUICK_ACTIONS = [
  {
    id: 'code',
    title: 'Generate Code',
    description: 'Help me write and debug code.',
    prompt: 'Write a reusable debounce function in JavaScript and explain how it works.',
  },
  {
    id: 'explain',
    title: 'Explain a Concept',
    description: 'Explain a complex topic simply.',
    prompt: 'Explain how neural networks learn, in simple terms with an analogy.',
  },
  {
    id: 'summarize',
    title: 'Summarize Text',
    description: 'Summarize long documents or articles.',
    prompt:
      'Summarize this article in a few key points: Remote work has shifted from a temporary measure to a permanent feature of modern employment. Companies report higher productivity and access to wider talent pools, while employees value flexibility and reduced commuting. However, challenges remain around collaboration, onboarding, and maintaining company culture. Hybrid models are emerging as a popular compromise.',
  },
  {
    id: 'write',
    title: 'Write Content',
    description: 'Create professional content.',
    prompt: 'Write a professional LinkedIn post announcing the launch of our new AI-powered productivity app.',
  },
  {
    id: 'problem',
    title: 'Solve a Problem',
    description: 'Help me solve a problem step by step.',
    prompt:
      'Help me solve this step by step: A train travels 300 km in 2.5 hours. If it increases its speed by 20%, how long will the same trip take?',
  },
  {
    id: 'general',
    title: 'Ask Anything',
    description: 'Start a general AI conversation.',
    prompt: 'What are some interesting things you can help me with?',
  },
];

export const DEFAULT_SETTINGS = {
  defaultModel: 'auto',
  enterToSend: true,
  autoScroll: true,
  showSuggestions: true,
  showModelBadge: true,
  streamSpeed: 'normal',
  language: 'en',
};
