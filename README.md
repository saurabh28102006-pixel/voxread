# 🎙️ VoxRead — AI Voice Book Companion

<div align="center">
  <img src="public/assets/logo.svg" alt="VoxRead Logo" width="80" height="80" />
  <h3>Transform Your Books into Interactive Real-Time Voice Conversations</h3>
  <p>Read, listen, quiz, and discuss any PDF book using next-gen conversational AI.</p>
</div>

---

## 📸 Screenshots

<div align="center">
  <img src="public/screenshots/home-preview.png" alt="VoxRead Home Library" width="85%" />
  <p><em>VoxRead Library & 3D Interactive Books</em></p>
  <br/>
  <img src="public/screenshots/voice-chat-preview.png" alt="VoxRead Voice Session" width="85%" />
  <p><em>Real-Time Voice Assistant & Live Transcription</em></p>
</div>

---

## ✨ Features

- **🎙️ Real-Time Voice Chat:** Talk to books verbally with natural cadence and low-latency voice responses using **Vapi AI**.
- **⚡ Multiple Conversation Modes:**
  - **Discussion:** Deep-dive into nuances and core philosophy.
  - **Key Takeaways:** Quick 2-minute actionable summary.
  - **Quiz Mode:** Test your comprehension with interactive trivia.
  - **Hindi / Hinglish Mode:** Full bilingual voice support.
- **📚 Smart PDF Ingestion:** Upload any PDF up to 50MB with instant semantic chunking and auto-generated cover page.
- **🐘 Neon PostgreSQL Serverless DB:** High-performance serverless SQL database with automated table migration and indexing.
- **🔐 Clerk Authentication:** Secure login & registration with dedicated `/sign-in` and `/sign-up` flows.
- **☁️ Vercel Blob Storage:** Fast cloud storage for PDF files and custom book covers.
- **📝 Live Speech-to-Text & Notes:** Live conversation transcript with one-click copy and Markdown notes download.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js 16 (Turbopack + App Router)](https://nextjs.org/)
- **Frontend:** [React 19](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), Lucide Icons
- **Database:** [Neon PostgreSQL](https://neon.tech/) (Serverless SQL)
- **Authentication:** [Clerk Auth](https://clerk.com/)
- **Voice AI:** [Vapi AI](https://vapi.ai/)
- **TTS Synthesis:** [ElevenLabs](https://elevenlabs.io/)
- **File Storage:** [Vercel Blob Storage](https://vercel.com/docs/storage/vercel-blob)

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/saurabh28102006-pixel/voxread.git
cd voxread
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Create a `.env` file in the root directory and add:
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

NEXT_PUBLIC_VAPI_API_KEY=your_vapi_public_key
NEXT_PUBLIC_ASSISTANT_ID=your_vapi_assistant_id

ELEVENLABS_API_KEY=your_elevenlabs_key

DATABASE_URL=postgresql://neondb_owner:password@ep-host.aws.neon.tech/neondb?sslmode=require&channel_binding=require

BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
GOOGLE_GEMINI_API_KEY=your_gemini_api_key
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the app.

---

## 🌐 Deploy to Vercel

1. Push your code to your GitHub repository.
2. Go to [Vercel Dashboard](https://vercel.com/) and click **"Add New Project"**.
3. Import your GitHub repository (`voxread`).
4. Add all environment variables from your `.env` into the Vercel **Environment Variables** section.
5. Click **Deploy**! 🚀
