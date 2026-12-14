# ConnectIQ – Smarter Ways to Connect

An AI-powered social media and real-time chat application (frontend, connected to the backend).

## Tech Stack
- React 19 + Vite
- Tailwind CSS 4 + daisyUI 5
- React Router
- Redux Toolkit + React Redux (app state)
- Axios (API calls) + Socket.IO client (real-time chat)

## Features (UI)
- Login & Signup
- Home feed with likes and comments
- Create Post with **AI Caption Generator**
- Explore & search people
- Profile page with edit profile
- Real-time chat with **Smart Reply** and **AI Conversation Summarizer**
- Fully responsive (mobile, tablet, desktop)

## Getting Started
1. Start the backend first (it runs on http://localhost:8000)
2. Then run the frontend:
```bash
cp .env.example .env
npm install
npm run dev
```
Open http://localhost:5173

## Folder Structure
```
src/
├── store/        # ALL API calls + app data (Redux Toolkit)
│   ├── api.js        # Axios setup (token + error message)
│   ├── socket.js     # Socket.IO connection
│   ├── store.js      # Combines all slices
│   ├── authSlice.js  # login, signup, profile edit, follow
│   ├── usersSlice.js # profile page, search, suggestions
│   ├── postsSlice.js # feed, create, like, comment, delete
│   ├── chatSlice.js  # chats, messages, real-time, online users
│   └── aiSlice.js    # AI captions, smart reply, summary
├── components/   # Reusable UI parts (no API calls)
├── pages/        # Pages (only useSelector + dispatch)
├── utils/        # Time formatting helpers
└── styles/       # CSS with meaningful class names (one file per page)
```

© 2026 ConnectIQ. All rights reserved.
