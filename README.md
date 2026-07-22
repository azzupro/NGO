# Aria — Personal AI Assistant

A complete Next.js AI SaaS application with **voice command support**, built on the original AI SaaS Starter Kit with payment gateway.

## ✨ New Features Added

### 🎤 Voice Commands
- **One-tap mic button** in the chat input — tap to speak, tap to stop
- Uses the browser's **Web Speech API** (works in Chrome, Edge, Safari)
- **Live audio visualization** shows you're being heard (animated bars)
- **Auto-submits** your voice command when you stop speaking
- Interim transcript display while speaking
- Graceful fallback if microphone not available

### 🤖 Personal AI Assistant (Aria)
- New **Aria persona** — warm, capable, proactive AI assistant
- **Smart task routing** — understands natural commands like:
  - "Calculate 15% tip on $84.50"
  - "Draft an email to reschedule my meeting"
  - "Create a morning routine checklist"
  - "Explain machine learning simply"
- **Markdown rendering** — responses with headings, lists, code blocks, tables
- **Beautiful empty state** with quick-start prompt suggestions
- Animated **thinking indicator** (bouncing dots)
- **Aria avatar** on each AI response

### 📱 Full Responsiveness
- Completely responsive from 320px to 4K
- Touch-friendly buttons and inputs
- Mobile-optimized header with compact logo + status badge
- Chat bubbles scale down elegantly on small screens
- Sidebar overlays work correctly on all screen sizes

## Getting Started

\`\`\`bash
npm install
\`\`\`

Create `.env.local`:
\`\`\`
OPENAI_API_KEY=your_key_here
\`\`\`

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000/text-generator](http://localhost:3000/text-generator)

## Voice Command Usage

1. Navigate to `/text-generator`
2. Click the **microphone icon** next to the attachment button
3. Speak your command naturally
4. Your spoken words auto-appear in the input and are submitted

**Browser support:** Chrome 33+, Edge 79+, Safari 14.1+

## Tech Stack

- **Next.js 15** (App Router)
- **Vercel AI SDK** with streaming
- **OpenAI GPT-4o-mini**
- **Web Speech API** (voice recognition)
- **Tailwind CSS v4** with full responsive design
- **react-markdown** for rich response formatting
