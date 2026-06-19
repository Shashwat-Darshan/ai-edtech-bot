# AI Ed-Tech Bot: Multimodal Chatbot with RAG & Generative UI

A production-grade, highly responsive educational chatbot application built with Next.js, Vercel AI SDK, and Groq API. The bot implements a complete Retrieval-Augmented Generation (RAG) system using vector search simulations with PostgreSQL (`pgvector`), handles multimodal inputs (text and image analysis), features tool-calling capability, and renders a fully interactive Generative UI for quizzes.

---

## 🌟 Key Features

1. **Multimodal Query Processing**:
   - **Text Queries**: Engaging, context-aware conversations on web development and database engineering.
   - **Visual Queries**: Handles image uploads, diagrams, and code screenshots using the low-latency `llama-3.2-11b-vision-preview` model.

2. **Retrieval-Augmented Generation (RAG)**:
   - Leverages a singleton PostgreSQL pooler connection (`pg` client) to fetch context from database tables.
   - Utilizes `pgvector` cosine similarity metrics to locate relevant textbook facts based on vector embedding distance (`<=>`), injecting authoritative ground-truth context into system prompts.

3. **Tool-Calling Orchestration**:
   - Dynamically registers the `createInteractiveQuiz` tool with structured parameters validated at runtime using Zod.
   - Allows the high-reasoning model (`llama-3.3-70b-versatile`) to generate customized multi-choice questions.

4. **Generative User Interface**:
   - Renders a custom `<QuizView />` component directly inside the chat flow when the model triggers the quiz generation tool.
   - Features real-time state management for question answering, score calculation, and post-submission styling (success/error states using emerald and rose dashboard alerts).

---

## 🛠️ Architecture & Tech Stack

- **Framework**: Next.js 15+ (App Router)
- **AI SDK**: Vercel AI SDK (with Unified Stream Providers and React UI hooks)
- **Model Provider**: Groq API
  - **High-Reasoning Text Model**: `llama-3.3-70b-versatile`
  - **Vision Model**: `llama-3.2-11b-vision-preview`
- **Database**: PostgreSQL (Supabase Connection Pooling with `pgvector` support)
- **Validation**: Zod (Type-safe runtime contracts)
- **Styling**: Tailwind CSS (Premium Dark Dashboard theme)

---

## 📁 Project Directory Structure

```text
src/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts      # API endpoint orchestrating RAG, Vision, and Tools
│   ├── layout.tsx            # Global metadata, layout, and font configuration
│   └── page.tsx              # Chat interface workspace with Vercel AI SDK hooks
├── components/
│   └── tools/
│       └── QuizView.tsx      # Generative UI component for rendering interactive quizzes
└── lib/
    ├── db.ts                 # Database retrieval engine with vector search query and pooling
    └── tools.ts              # Zod validation schema & static TypeScript types for the quiz tool
```

---

## 🚀 Setup & Local Installation

### Prerequisites
- Node.js (v18.x or later)
- NPM, Yarn, or PNPM
- A Groq API Key (from [console.groq.com](https://console.groq.com))
- A PostgreSQL Database URL (with the `pgvector` extension enabled, e.g., Supabase)

### Step 1: Clone the Repository
```bash
git clone <your-repository-url>
cd ai-edtech-bot
```

### Step 2: Configure Environment Variables
Create a `.env` file in the root directory and add the following variables:
```env
GROQ_API_KEY=your_groq_api_key_here
DATABASE_URL=postgresql://<username>:<password>@<host>:<port>/<dbname>?sslmode=require
```

### Step 3: Install Dependencies
```bash
npm install
```

### Step 4: Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Step 5: Build for Production
Confirm the entire pipeline compiles cleanly:
```bash
npm run build
```

---

## 📖 Demonstration Guide & Test Scenarios

### Scenario 1: Standard Chat & Text-based RAG
1. Type: `"What is Next.js?"` or `"Explain PostgreSQL vector search."`
2. The chatbot fetches context from the PostgreSQL database using cosine similarity distance, injects it as ground truth, and replies.
3. Observe how the bot references the authoritative source facts stored in the RAG repository.

### Scenario 2: Multimodal Diagram Analysis
1. Click the upload button (if available) or copy/paste an educational diagram, text screenshot, or system architecture flowchart into the input box.
2. The endpoint detects the image payload and redirects it to the `llama-3.2-11b-vision-preview` engine.
3. The bot returns a precise explanation of the visual components.

### Scenario 3: Generative UI - Creating a Quiz
1. Ask the chatbot: `"Can you create a quiz on React and Next.js?"`
2. The model decides to call the `createInteractiveQuiz` tool.
3. The chatbot renders the Generative UI component inline inside the chat window.
4. Try selecting options. Notice that you cannot submit until all questions are answered. After submission, correct answers turn emerald and incorrect ones turn rose.

---

## 📝 Submission & Deployment Details

- **Live Chatbot Link**: [Insert Vercel Deployment URL Here]
- **GitHub Repository**: [Insert GitHub Repository URL Here]
- **Submission Date**: June 2026 (Submitted for AI Ready School Assignment)
