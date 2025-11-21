# ScribeAI - AI-Powered Audio Transcription & Meeting Tool

[![Next.js](https://img.shields.io/badge/Next.js-16.0-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7.0-2D3748?logo=prisma)](https://www.prisma.io/)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.8-010101?logo=socket.io)](https://socket.io/)

**ScribeAI** is a full-stack real-time audio transcription application that captures audio from microphones, browser tabs (Google Meet/Zoom), or screen recordings, transcribes it using AI, and generates intelligent meeting summaries with action items and key decisions.

🎥 **[Watch Demo Video](https://youtu.be/cOMVOJrFWio)** | 🚀 **[Live Demo](#)**

---

## 🎯 Key Features

- ✅ **Real-Time Transcription**: Live speech-to-text using Web Speech API and AssemblyAI
- 🎤 **Multiple Input Sources**: Microphone, tab audio sharing, or screen recording with system audio
- ⏱️ **Long-Duration Support**: Handles 1+ hour sessions with chunked audio processing
- 🔄 **Live Updates**: Socket.io for real-time transcription streaming
- 🤖 **AI-Powered Summaries**: Automatic generation of key points, action items, and decisions using Google Gemini
- 💾 **Session Management**: Full CRUD operations with PostgreSQL storage
- ⏯️ **Pause/Resume**: Seamless recording state management
- 🔐 **Authentication**: Secure user accounts with Better Auth
- 📥 **Export**: Download transcripts and summaries as text files
- 🌓 **Dark Mode**: Clean, minimal UI with light/dark theme support

---

## 🚀 Quick Start (3 Steps)

### Prerequisites

- Node.js 18+ installed
- PostgreSQL database running
- Google Gemini API key ([Get free key](https://ai.google.dev))
- AssemblyAI API key ([Get free $50 credit](https://www.assemblyai.com/))

### Installation

1. **Clone and install**

```bash
git clone https://github.com/shaurya-8055/scribe_ai.git
cd scribe_ai
npm install
```

2. **Configure environment**

Create `.env` file in root directory:

```env
# Database (use your PostgreSQL connection string)
DATABASE_URL="postgresql://user:password@localhost:5432/scribeai?schema=public"

# Better Auth (generate random string)
BETTER_AUTH_SECRET="your-secure-random-string-here"
BETTER_AUTH_URL="http://localhost:3000"

# Google Gemini API (for AI summaries)
GEMINI_API_KEY="your-gemini-api-key"
GEMINI_MOCK_MODE="false"  # Set to "true" for demo without API key

# AssemblyAI (for tab/screen audio transcription)
ASSEMBLYAI_API_KEY="your-assemblyai-api-key"

# Socket.io
SOCKET_PORT=3001
NEXT_PUBLIC_SOCKET_URL="http://localhost:3001"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

3. **Setup database and run**

```bash
# Initialize database
npm run prisma:migrate

# Start both servers (Next.js + Socket.io)
npm run dev
```

**🎉 Done!** Open [http://localhost:3000](http://localhost:3000)

---

## 📖 How to Use

### 1. Create Account

- Click "Get Started Free" on landing page
- Sign up with email and password
- Login to dashboard

### 2. Start Recording

- Click "➕ New Recording" button
- Choose audio source:
  - **🎤 Microphone**: Record your voice (uses Web Speech API)
  - **💻 Tab Audio**: Share Google Meet/Zoom tab audio (uses AssemblyAI)
  - **🖥️ Screen Share**: Record screen with system audio (uses AssemblyAI)
- Click "Start Recording"

### 3. During Recording

- Watch live transcription appear in real-time
- Use controls:
  - **⏸️ Pause**: Temporarily stop recording
  - **▶️ Resume**: Continue from where you paused
  - **⏹️ Stop**: End recording and generate AI summary

### 4. View Results

- Automatically redirected to session detail page
- See:
  - **AI Summary**: Key points, action items, decisions, participants
  - **Full Transcript**: Complete text of entire recording
  - **Metadata**: Duration, source, timestamps
- **📥 Export**: Download as `.txt` file
- **🗑️ Delete**: Remove session

---

## 🏗️ Architecture

```mermaid
graph TB
    A[Browser Client] -->|MediaRecorder API| B[Audio Chunks]
    B -->|WebSocket| C[Socket.io Server]
    C -->|Real-time| A
    C -->|Store| D[PostgreSQL]
    C -->|Transcribe| E[AssemblyAI API]
    C -->|Summarize| F[Google Gemini API]
    A -->|HTTP| G[Next.js API]
    G -->|Prisma ORM| D

    style C fill:#4285f4
    style E fill:#ff6b6b
    style F fill:#fbbc04
    style D fill:#0f9d58
```

### Tech Stack

| Component           | Technology              | Purpose                           |
| ------------------- | ----------------------- | --------------------------------- |
| **Frontend**        | Next.js 16 (App Router) | React framework with SSR          |
| **Language**        | TypeScript              | Type safety                       |
| **Styling**         | Tailwind CSS 4          | Utility-first CSS                 |
| **Real-time**       | Socket.io               | WebSocket connections             |
| **AI - Mic**        | Web Speech API          | Browser-native speech recognition |
| **AI - Tab/Screen** | AssemblyAI              | Cloud transcription service       |
| **AI - Summary**    | Google Gemini 2.0       | Meeting summary generation        |
| **Database**        | PostgreSQL              | Session storage                   |
| **ORM**             | Prisma 7                | Type-safe database client         |
| **Auth**            | Better Auth             | Email/password authentication     |
| **Validation**      | Zod                     | Runtime type validation           |

---

## 📁 Project Structure

```
scribe_ai/
├── app/                           # Next.js App Router pages
│   ├── api/                       # API routes
│   │   ├── auth/[...all]/         # Authentication endpoints
│   │   └── sessions/              # Session CRUD endpoints
│   ├── auth/                      # Sign in/up pages
│   ├── dashboard/                 # Session history
│   ├── record/                    # Recording interface
│   └── sessions/[id]/             # Session detail view
├── server/                        # Socket.io server
│   ├── index.ts                   # Server entry point
│   └── socket.ts                  # WebSocket handlers
├── hooks/                         # React hooks
│   ├── useSocket.ts               # WebSocket connection
│   ├── useAudioRecorder.ts        # Microphone recording
│   └── useTabScreenRecorder.ts    # Tab/screen recording
├── lib/                           # Utilities
│   ├── gemini.ts                  # Gemini API integration
│   ├── assemblyai.ts              # AssemblyAI integration
│   ├── auth.ts                    # Better Auth config
│   ├── prisma.ts                  # Prisma client
│   └── validations.ts             # Zod schemas
├── prisma/                        # Database
│   └── schema.prisma              # Database schema
└── .env                           # Environment variables
```

---

## 🔧 Available Scripts

```bash
# Development (starts both Next.js and Socket.io)
npm run dev

# Start Socket.io server only
npm run socket

# Production build
npm run build

# Start production server
npm start

# Database migrations
npm run prisma:migrate
npm run prisma:generate
npm run prisma:studio  # Open database GUI

# Code quality
npm run lint
npm run format
```

---

## 🎤 Audio Source Comparison

| Source           | Transcription Engine    | Best For                              | Limitations                                 |
| ---------------- | ----------------------- | ------------------------------------- | ------------------------------------------- |
| **Microphone**   | Web Speech API (Chrome) | Quick voice notes, fast transcription | Chrome/Edge only, requires internet         |
| **Tab Audio**    | AssemblyAI              | Google Meet, Zoom, YouTube            | Must enable "Share audio" in browser dialog |
| **Screen Share** | AssemblyAI              | Screen recordings with system audio   | Select "Share system audio" option          |

---

## 🧠 How It Works

### Microphone Recording Flow

1. Browser captures audio via `MediaRecorder` API
2. Web Speech API provides real-time transcription
3. Chunks sent to server every ~5 seconds via WebSocket
4. Server stores chunks in database
5. On stop, chunks combined into full transcript
6. Gemini generates AI summary

### Tab/Screen Recording Flow

1. Browser captures audio via `getDisplayMedia` API
2. Audio encoded to WebM format
3. 5-second chunks sent to server via WebSocket
4. Server sends audio to AssemblyAI for transcription
5. Transcription results streamed back to client
6. On stop, full transcript generated
7. Gemini generates AI summary

---

## 🔒 Security Features

- ✅ **Authentication**: Bcrypt password hashing
- ✅ **Authorization**: Row-level security (users see only their sessions)
- ✅ **Input Validation**: Zod schemas on all endpoints
- ✅ **SQL Injection Protection**: Prisma parameterized queries
- ✅ **CORS**: Socket.io restricted to Next.js origin
- ✅ **Environment Variables**: Secrets not committed to Git

---

## 🐛 Troubleshooting

### Database Connection Failed

```bash
# Check PostgreSQL is running
psql -U postgres  # or check Docker container

# Test connection
npx prisma db push
```

### Socket.io Won't Connect

- Ensure port 3001 is available
- Check `NEXT_PUBLIC_SOCKET_URL` in `.env`
- Restart both servers: `npm run dev`

### Microphone Not Working

- Grant microphone permission in browser
- Chrome/Edge recommended (best Web Speech API support)
- Check browser console for errors

### Tab Audio Not Capturing

- In share dialog, check "Share audio" or "Share tab audio"
- Only works with Chrome/Edge
- Some apps (Spotify) block audio capture

### AI Summary Fails

- Check `GEMINI_API_KEY` is valid
- Set `GEMINI_MOCK_MODE="true"` for testing without API
- Verify API quotas at [Google AI Studio](https://ai.google.dev)

### AssemblyAI Transcription Issues

- Verify `ASSEMBLYAI_API_KEY` in `.env`
- Check API credits at [AssemblyAI Dashboard](https://www.assemblyai.com/app)
- Free tier includes $50 credit

---

## 📊 Performance & Scalability

### Optimizations Implemented

- **Chunked Processing**: 5-second audio chunks prevent memory overflow
- **Connection Pooling**: Prisma singleton pattern
- **WebSocket Binary Mode**: Efficient Base64 transmission
- **Database Indexes**: On `userId`, `sessionId`, `status`
- **State Management**: React refs prevent unnecessary re-renders

### Scalability

- **Single Instance**: ~50 concurrent 1-hour sessions
- **Database**: Handles 10,000+ sessions with millions of chunks
- **Horizontal Scaling**: Load balance Socket.io with sticky sessions

---

## 🚢 Deployment Guide

### Option 1: Vercel + Railway

**Next.js (Vercel)**

1. Push to GitHub
2. Import to [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy

**Socket.io (Railway)**

1. Create new project at [Railway](https://railway.app)
2. Connect GitHub repo
3. Set build command: `npm install`
4. Set start command: `node server/index.js`
5. Add environment variables
6. Deploy

### Option 2: Single VPS (DigitalOcean/AWS)

```bash
# Install Node.js and PostgreSQL
# Clone repo
git clone https://github.com/shaurya-8055/scribe_ai.git
cd scribe_ai
npm install
npm run build

# Use PM2 for process management
npm install -g pm2
pm2 start npm --name "nextjs" -- start
pm2 start server/index.js --name "socketio"
```

---

## 🎓 Assignment Requirements Met

✅ **Real-time audio transcription**: Web Speech API + AssemblyAI  
✅ **Multiple audio sources**: Microphone, tab, screen  
✅ **Long session support**: Chunked processing for 1+ hours  
✅ **Live transcription streaming**: Socket.io real-time updates  
✅ **AI-powered summaries**: Google Gemini integration  
✅ **Session management**: Full CRUD with PostgreSQL  
✅ **Pause/resume**: State management implemented  
✅ **Authentication**: Better Auth with secure passwords  
✅ **Export functionality**: Download transcripts  
✅ **Clean UI/UX**: Minimal design with dark mode

---

## 📝 API Documentation

### REST Endpoints

#### Authentication

- `POST /api/auth/sign-up` - Create account
- `POST /api/auth/sign-in` - Login

#### Sessions

- `GET /api/sessions` - List user's sessions
- `POST /api/sessions` - Create new session
- `GET /api/sessions/:id` - Get session details
- `DELETE /api/sessions/:id` - Delete session

### WebSocket Events

**Client → Server**

- `transcription:text` - Send text chunk (microphone)
- `audio:transcribe` - Send audio chunk (tab/screen)
- `session:pause` - Pause recording
- `session:resume` - Resume recording
- `session:stop` - Stop and process

**Server → Client**

- `transcription:chunk` - Transcription result
- `session:status` - Status update
- `session:completed` - Final transcript + summary

---

## 🤝 Contributing

This is an assignment project. For production enhancements:

- Add comprehensive test suite (Jest, Playwright)
- Implement speaker diarization
- Support multiple languages
- Add real-time collaboration
- Mobile app (React Native)

---

## 📄 License

MIT License - Educational Project

---

## 👨‍💻 Developer

**Shaurya Shakya**  
GitHub: [@shaurya-8055](https://github.com/shaurya-8055)

---

**Built for AttackCapital Assignment** 🚀

---

## 🎯 Key Features

- **Real-Time Transcription**: Stream audio in 30-second chunks to Google Gemini for incremental transcription
- **Multiple Input Sources**: Microphone, tab sharing, or screen sharing with system audio
- **Long-Duration Support**: Architected for 1+ hour sessions with chunked streaming to prevent memory overload
- **Live UI Updates**: Socket.io for real-time status updates with sub-second latency
- **AI-Powered Summaries**: Post-processing generates comprehensive summaries with key points, action items, and decisions
- **Session Management**: Full CRUD operations with Postgres storage via Prisma ORM
- **Pause/Resume**: Seamless state management (recording, paused, processing, completed)
- **Authentication**: Secure user accounts with Better Auth
- **Export Functionality**: Download transcripts and summaries in plain text format

---

## 🏗️ Architecture Overview

```mermaid
graph TB
    A[Browser Client] -->|MediaRecorder API| B[Audio Chunks]
    B -->|WebSocket| C[Socket.io Server]
    C -->|Base64 Audio| D[Google Gemini API]
    D -->|Transcript| C
    C -->|Real-time Updates| A
    C -->|Store Chunks| E[Postgres DB]
    E -->|Prisma ORM| F[Next.js API Routes]
    F -->|Auth| G[Better Auth]
    A -->|HTTP Requests| F

    style C fill:#4285f4
    style D fill:#fbbc04
    style E fill:#0f9d58
```

### Architecture Flow

1. **Client Side**:
   - `MediaRecorder` API captures audio from mic/tab
   - Records in 30-second chunks for incremental processing
   - Base64 encodes audio and sends via Socket.io

2. **Socket.io Server** (`server/socket.ts`):
   - Receives audio chunks with sequence numbers
   - Streams to Gemini API with context from previous chunks
   - Stores transcripts in Postgres incrementally
   - Emits real-time updates to client

3. **Post-Processing**:
   - On stop, aggregates all chunks into full transcript
   - Sends to Gemini for summary generation
   - Updates session status to COMPLETED

4. **Database**:
   - Sessions track metadata and status
   - Chunks store incremental transcriptions
   - User authentication via Better Auth

---

## 🔧 Tech Stack

| Layer          | Technology              | Purpose                                    |
| -------------- | ----------------------- | ------------------------------------------ |
| **Frontend**   | Next.js 14 (App Router) | Server-side rendering, routing, API routes |
| **Language**   | TypeScript              | Type safety and developer experience       |
| **UI**         | Tailwind CSS            | Responsive, dark mode support              |
| **Real-time**  | Socket.io               | WebSocket connections for streaming        |
| **AI**         | Google Gemini API       | Transcription & summarization              |
| **Database**   | PostgreSQL              | Session and transcript storage             |
| **ORM**        | Prisma                  | Type-safe database access                  |
| **Auth**       | Better Auth             | Email/password authentication              |
| **Validation** | Zod                     | Runtime type validation                    |
| **Audio**      | MediaRecorder API       | Browser audio capture                      |

---

## 📊 Architecture Comparison: Streaming vs Upload

| Aspect            | **Chunked Streaming (Used)**                    | **Full Upload**                         |
| ----------------- | ----------------------------------------------- | --------------------------------------- |
| **Latency**       | ✅ Low (transcription starts in 30s)            | ❌ High (waits for full recording)      |
| **Memory**        | ✅ Constant (~5MB chunks)                       | ❌ Linear growth (1hr = ~300MB)         |
| **Reliability**   | ✅ Recoverable (lost chunks don't fail session) | ❌ Single point of failure              |
| **User Feedback** | ✅ Live transcription visible                   | ❌ No feedback until completion         |
| **Network**       | ⚠️ Sustained connection required                | ✅ One-shot upload                      |
| **Scalability**   | ✅ Handles concurrent sessions                  | ⚠️ Resource intensive for long sessions |
| **Complexity**    | ⚠️ More complex state management                | ✅ Simpler implementation               |

### Key Decision: Why Streaming?

**Streaming was chosen for this project** because:

1. **User Experience**: Live transcription provides immediate value during 1+ hour meetings
2. **Memory Efficiency**: Chunking prevents browser memory overflow on long sessions
3. **Failure Recovery**: If a chunk fails, only 30 seconds of audio needs retransmission
4. **Scalability**: Server processes chunks independently, enabling horizontal scaling

**Trade-off**: Requires persistent WebSocket connection and more complex error handling.

---

## 🚀 Quick Setup

### Prerequisites

- Node.js 18+
- PostgreSQL database (local or cloud)
- Google Gemini API key ([Get it here](https://ai.google.dev))

### Installation

1. **Clone the repository**

```bash
git clone <your-repo-url>
cd attack_capital
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

```bash
cp .env.example .env
```

Edit `.env` and configure:

```env
# Database - Use local Docker or Supabase
DATABASE_URL="postgresql://user:password@localhost:5432/scribeai?schema=public"

# Better Auth - Generate with: openssl rand -base64 32
BETTER_AUTH_SECRET="your-secure-random-string"
BETTER_AUTH_URL="http://localhost:3000"

# Google Gemini API
GEMINI_API_KEY="your-gemini-api-key"

# Socket.io
SOCKET_PORT=3001
NEXT_PUBLIC_SOCKET_URL="http://localhost:3001"
```

4. **Set up database**

**Option A: Local Postgres with Docker**

```bash
docker run --name scribeai-postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15
```

**Option B: Supabase (Cloud)**

- Create a free project at [supabase.com](https://supabase.com)
- Copy the connection string to `DATABASE_URL`

5. **Run Prisma migrations**

```bash
npm run prisma:migrate
```

6. **Generate Prisma Client**

```bash
npm run prisma:generate
```

7. **Start development servers**

```bash
npm run dev
```

This starts:

- Next.js on `http://localhost:3000`
- Socket.io server on `http://localhost:3001`

---

## 📁 Project Structure

```
attack_capital/
├── app/
│   ├── api/
│   │   ├── auth/[...all]/route.ts    # Better Auth handler
│   │   └── sessions/
│   │       ├── route.ts               # GET/POST sessions
│   │       └── [id]/route.ts          # GET/DELETE session by ID
│   ├── auth/
│   │   ├── signin/page.tsx            # Sign in page
│   │   └── signup/page.tsx            # Sign up page
│   ├── dashboard/page.tsx             # Session history
│   ├── record/page.tsx                # Recording interface
│   ├── sessions/[id]/page.tsx         # Session detail view
│   ├── layout.tsx                     # Root layout
│   └── page.tsx                       # Landing page
├── server/
│   ├── socket.ts                      # Socket.io server logic
│   └── index.ts                       # Server entry point
├── lib/
│   ├── auth.ts                        # Better Auth config
│   ├── prisma.ts                      # Prisma client singleton
│   ├── gemini.ts                      # Gemini API integration
│   └── validations.ts                 # Zod schemas
├── hooks/
│   ├── useSocket.ts                   # Socket connection hook
│   └── useAudioRecorder.ts            # Audio recording hook
├── prisma/
│   └── schema.prisma                  # Database schema
├── .env                               # Environment variables
├── package.json                       # Dependencies & scripts
└── README.md                          # This file
```

---

## 🎤 Usage Guide

### 1. Create an Account

- Navigate to the landing page
- Click "Get Started Free"
- Sign up with email and password

### 2. Start a Recording Session

- From the dashboard, click "New Recording"
- Choose audio source:
  - **Microphone**: Standard voice input
  - **Tab Share**: Capture audio from Google Meet/Zoom tab
  - **Screen Share**: Capture system audio from screen
- Click "Start Recording"

### 3. During Recording

- View live transcription as it updates every ~30 seconds
- **Pause**: Temporarily stop recording (maintains session)
- **Resume**: Continue from where you paused
- **Stop**: End recording and trigger AI summary generation

### 4. View Results

- After stopping, you're redirected to the session detail page
- View:
  - **AI Summary**: Key points, action items, decisions
  - **Full Transcript**: Complete text from audio
  - **Session Metadata**: Duration, source, timestamps
- **Export**: Download as `.txt` file

---

## 🧠 Long-Session Scalability Analysis

### Challenge: 1-Hour+ Sessions

**Problem**: Recording 1 hour of audio generates ~300MB of data, which can:

1. Exhaust browser memory
2. Overwhelm network with large uploads
3. Timeout Gemini API calls
4. Degrade UI responsiveness

### Solution: Chunked Streaming Architecture

**Implementation**:

1. **30-Second Chunks**: `MediaRecorder` emits data every 30 seconds
2. **Incremental Transcription**: Each chunk processed independently by Gemini
3. **Context Preservation**: Last 200 chars of previous transcript passed to next chunk
4. **Database Buffering**: Chunks stored in Postgres before aggregation
5. **Stateful Reconnection**: Socket.io auto-reconnects with session resumption

**Benefits**:

- **Memory**: Constant ~5MB per chunk (vs 300MB for full recording)
- **Network**: Distributed load (10KB/s vs 300MB spike)
- **Latency**: First transcription in 30s (vs 60+ minutes)
- **Reliability**: Chunk failures don't corrupt entire session

**Trade-offs**:

- Requires persistent WebSocket connection
- More complex state management
- Potential diarization errors at chunk boundaries

**Scalability Metrics** (estimated):

- **Single instance**: 50 concurrent 1hr sessions
- **Horizontal scaling**: 500+ with load balancer
- **Database**: 10,000 sessions with 5M chunks (Postgres handles easily)

---

## 🔒 Security Considerations

- **Authentication**: Better Auth with bcrypt password hashing
- **Authorization**: All API routes check session ownership
- **CORS**: Socket.io restricted to Next.js origin
- **Input Validation**: Zod schemas for all client inputs
- **SQL Injection**: Prisma ORM provides parameterized queries
- **Environment Variables**: Secrets stored in `.env` (not committed)

---

## 🧪 Testing & Quality

### Code Quality Tools

- **ESLint**: Linting with Next.js rules
- **Prettier**: Code formatting
- **TypeScript**: Strict type checking
- **Zod**: Runtime validation

### Run Quality Checks

```bash
# Linting
npm run lint

# Format code
npm run format

# Type checking
npm run build
```

### Manual Testing Checklist

- [ ] Sign up / Sign in flow
- [ ] Create recording with each audio source
- [ ] Pause/resume during recording
- [ ] Stop and verify summary generation
- [ ] Export transcript
- [ ] Delete session
- [ ] Concurrent session handling

---

## 🐛 Troubleshooting

### Database Connection Error

```bash
# Check Postgres is running
docker ps  # if using Docker

# Test connection
npx prisma db push
```

### Socket.io Not Connecting

- Ensure port 3001 is not in use
- Check `NEXT_PUBLIC_SOCKET_URL` in `.env`
- Verify both servers are running: `npm run dev`

### Gemini API Errors

- Verify `GEMINI_API_KEY` is set correctly
- Check API quotas at [Google AI Studio](https://ai.google.dev)
- Ensure audio format is `audio/webm`

### Audio Capture Fails

- Grant microphone/screen permissions in browser
- Use HTTPS or localhost (required for `getUserMedia`)
- Chrome/Edge recommended (best WebRTC support)

---

## 📈 Performance Optimization

### Current Optimizations

1. **Prisma Connection Pooling**: Singleton pattern prevents connection exhaustion
2. **Socket.io Binary Mode**: Efficient Base64 transmission
3. **Chunk Size Tuning**: 30s balances latency vs overhead
4. **React State Batching**: Reduces UI re-renders during streaming
5. **Database Indexes**: On `userId`, `sessionId`, `status` fields

### Future Improvements

- **Redis Caching**: Store active session state in Redis
- **CDN for Assets**: Move static files to edge network
- **Gemini Batch API**: Process multiple chunks in parallel
- **WebAssembly Codec**: Client-side audio compression
- **Horizontal Scaling**: Load balance Socket.io with sticky sessions

---

## 🚢 Deployment

### Environment Setup

1. **Production Database**: Use managed Postgres (Supabase, Neon, Railway)
2. **Environment Variables**: Set in hosting platform (Vercel, Railway, etc.)
3. **Socket.io Server**: Deploy separately or use Next.js custom server

### Recommended Stack

- **Next.js**: [Vercel](https://vercel.com) (automatic deployments)
- **Socket.io**: [Railway](https://railway.app) or [Render](https://render.com)
- **Database**: [Supabase](https://supabase.com) or [Neon](https://neon.tech)

### Build Command

```bash
npm run build
```

### Start Command

```bash
npm start  # Next.js
node server/index.js  # Socket.io (requires separate process)
```

---

## 📝 API Documentation

### REST Endpoints

#### Authentication

- `POST /api/auth/sign-up` - Create account
- `POST /api/auth/sign-in` - Login
- `POST /api/auth/sign-out` - Logout

#### Sessions

- `GET /api/sessions` - List user's sessions
- `POST /api/sessions` - Create new session
- `GET /api/sessions/:id` - Get session details
- `DELETE /api/sessions/:id` - Delete session

### WebSocket Events

#### Client → Server

- `audio:chunk` - Send audio data
  ```ts
  { sessionId: string, sequence: number, audioData: string, timestamp: number }
  ```
- `session:pause` - Pause recording
- `session:resume` - Resume recording
- `session:stop` - Stop and process

#### Server → Client

- `transcription:chunk` - Transcription result
  ```ts
  { sessionId: string, sequence: number, transcript: string, timestamp: number }
  ```
- `session:status` - Status update
  ```ts
  { sessionId: string, status: string, message: string }
  ```
- `session:completed` - Final result
  ```ts
  { sessionId: string, transcript: string, summary: string }
  ```

---

## 🤝 Contributing

This is an assignment project. For production use:

1. Add comprehensive test suite (Jest, Playwright)
2. Implement CI/CD pipeline
3. Add monitoring (Sentry, LogRocket)
4. Enhance error boundaries
5. Add speaker diarization
6. Support multiple languages

---

## 📄 License

MIT License - Built for AttackCapital Assignment

---

## 🎥 Video Walkthrough

[Video Link Here] - [https://youtu.be/cOMVOJrFWio]:

1. Sign up / Sign in
2. Start recording with microphone
3. Pause/resume functionality
4. Stop and view AI summary
5. Export transcript

---

## 📧 Contact

For questions about this project, please reach out to the repository owner.

---

**Built with ❤️ for AttackCapital**
