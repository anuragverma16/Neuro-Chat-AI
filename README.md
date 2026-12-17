# NeuroChat AI — Frontend

A premium, frontend-only AI chatbot UI (React + Vite + Tailwind CSS v4). There is **no backend**:
auth, chat responses and streaming are mocked in `src/services/`, ready to swap for a MERN API.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build → dist/
npm run preview      # serve the production build
npm run build:artifact   # relative paths + hash routing, for static hosting in a sub-folder
```

Requires Node 18+ (20+ recommended).

### Dependencies

```bash
npm install react react-dom react-router-dom framer-motion lucide-react \
  react-markdown remark-gfm react-syntax-highlighter @fontsource-variable/inter
npm install -D vite @vitejs/plugin-react tailwindcss @tailwindcss/vite
```

### Tailwind CSS v4 setup

There is no `tailwind.config.js` in v4. Tailwind is loaded by the Vite plugin (`vite.config.js`), and
the theme lives in `src/index.css`:

- `@import "tailwindcss";`
- `@custom-variant dark (&:where(.dark, .dark *));` lets the `.dark` class switch themes
- `@theme inline { … }` maps CSS variables to utilities such as `bg-bg`, `bg-sidebar`, `bg-surface`,
  `border-line`, `text-fg`, `text-muted` and `bg-accent`

## Folder structure

```text
src/
├── components/
│   ├── ui/                 Popover, Modal, Controls (Toggle, Segmented, IconButton), Toast
│   ├── Sidebar.jsx         collapsible rail + mobile drawer, grouped history, rename/delete
│   ├── Header.jsx          sidebar toggle, model dropdown, title rename, share, more menu
│   ├── ChatInterface.jsx   welcome ↔ conversation transition, auto-scroll
│   ├── WelcomeScreen.jsx
│   ├── SuggestionCards.jsx quick actions → sendMessage(prompt)
│   ├── MessageBubble.jsx   edit / copy / like / regenerate / retry / follow-ups / engine badge
│   ├── MarkdownRenderer.jsx  GFM markdown, syntax highlighting, copy-code
│   ├── MessageComposer.jsx auto-resize, attachments, mock mic, stop, model pill
│   ├── ModelSelector.jsx   Auto · LLM · NLP
│   ├── TypingIndicator.jsx
│   ├── AuthModal.jsx       keeps the pending message during sign-in
│   ├── AuthForms.jsx       Login / Signup / Forgot forms (shared by modal and pages)
│   ├── AuthLayout.jsx
│   ├── SettingsModal.jsx
│   ├── SearchModal.jsx     ⌘K conversation search
│   ├── UserProfile.jsx
│   └── Logo.jsx
├── pages/          Chat, Login, Signup, ForgotPassword
├── context/        AuthContext, ChatContext, ThemeContext
├── services/       chatService.js, authService.js   ← replace with real API calls
├── hooks/          useAutoResize, useClickOutside, useCopy, useMediaQuery
├── utils/          constants (quick-action prompts, defaults), helpers, storage, seed
├── App.jsx
├── main.jsx
└── index.css
```

## How the main flows work

- **One send function.** The composer, quick-action cards, follow-up chips and the post-login flush
  all call `sendMessage(text, { attachments })` from `ChatContext`.
- **Guest → auth → auto-send.** If a guest sends, the message is stored as `pending` and the auth
  modal opens. After a mock login or signup it is sent automatically. If the modal is closed instead,
  the prompt goes back into the composer, so nothing is lost.
- **Engines.** `resolveEngine()` in `chatService.js` sends greetings and simple intents to **NLP** and
  open-ended tasks to the **LLM** when the model is set to Auto. Each reply shows
  `LLM · Generative response` or `NLP · Intent-based response`.
- **Persistence.** The conversations, active chat, model, settings, theme, font size, sidebar state and
  user are saved in LocalStorage under the `neurochat:` prefix.

### Demo tips

- Create an account through Sign up, then use that email and password to sign in. Accounts are stored locally in the browser for this frontend-only demo.
- Put `/error` in a message to simulate a failed response. Retrying it succeeds.
- Shortcuts: `⌘/Ctrl + K` opens search, `⌘/Ctrl + Shift + O` starts a new chat, `Shift + Enter` adds a new line.

## Connecting a MERN backend

1. Create `.env.local` with `VITE_API_BASE_URL=http://localhost:5000/api`.
2. In `src/services/chatService.js`, replace the body of `generateResponse()` with a call to
   `fetch(\`${API_BASE_URL}/chat\`, { method: 'POST', body: JSON.stringify({ prompt, model }), signal })`
   that returns `{ content, engine, responseType, suggestions }`. Keep passing `signal` so the Stop button keeps working.
3. For real streaming, replace `streamText()` with a reader over a `ReadableStream` or SSE that
   calls `onUpdate(partialText)` as text arrives.
4. In `src/services/authService.js`, swap each function for `/auth/login`, `/auth/signup` and so on, and store the JWT
   (for example in `AuthContext` next to `user`).
5. To keep history on the server, load and save conversations in `ChatContext` through new service functions
   (`listConversations`, `saveConversation`, `deleteConversation`) in place of LocalStorage.

### Google sign-in

Create an OAuth 2.0 Web application client in Google Cloud Console, add `http://localhost:5173` and
your deployed origin to Authorized JavaScript origins, then add its client ID to `.env.local`:

```text
VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

If only your Google account can sign in, check the OAuth consent screen's audience and publishing
status in Google Cloud Console. While the app is in Testing, only accounts listed as test users can
sign in; add the other accounts there or publish the app for the intended audience. Also make sure
each environment's exact origin is listed under Authorized JavaScript origins.

Restart Vite after changing `.env.local`. Never put an OAuth client secret in frontend code or a
`VITE_` variable; browser apps use the client ID, not the secret. Google sign-in returns the
authenticated Google profile in this frontend-only demo. For a production app, verify the access
token or ID token on your backend and issue your own session JWT.
