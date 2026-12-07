# Nova AI Chatbot 🤖

A full-stack AI chatbot built with Next.js, Node.js, MongoDB, and Groq AI.

## Features

- 🔐 JWT Authentication (register / login)
- 💬 Real AI responses via Groq (free, no credit card)
- 🎤 Voice input using Web Speech API
- 📎 File & photo uploads (images, PDFs, docs)
- 🗂️ Persistent conversations with sidebar
- ⭐ Star ratings on AI messages
- 📋 Copy button on AI responses
- 🌙 Dark glassmorphism UI with animated gradient
- ⚡ Real-time infrastructure with Socket.io

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB Atlas |
| AI | Groq API (free) |
| Real-time | Socket.io |
| Auth | JWT |
| File Upload | Multer |

## Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/nova-ai-chatbot.git
cd nova-ai-chatbot
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
# Fill in your values in .env
npm run dev
```

### 3. Frontend setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Open in browser
```
http://localhost:3000
```

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

- `MONGO_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — any long random string
- `GROQ_API_KEY` — free key from [console.groq.com/keys](https://console.groq.com/keys)

## Getting a Free Groq API Key

1. Go to [console.groq.com](https://console.groq.com)
2. Sign up for free
3. Go to API Keys → Create new key
4. Copy the key (starts with `gsk_`) into your `.env`
