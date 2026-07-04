# AI Study Assistant - Smart Learning Platform

A production-quality full-stack web application for AI-powered studying, featuring a React student frontend, Angular admin panel, Node.js/Express backend, MongoDB database, and Google Gemini AI integration.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend (Student)** | React 18, React Router, Axios, Recharts, React Markdown |
| **Admin Panel** | Angular 17, Angular Material, RxJS, Reactive Forms |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB with Mongoose ODM |
| **AI** | Google Gemini Pro API |
| **Auth** | JWT, bcrypt |
| **File Upload** | Multer |

## Project Structure

```
ai-study-assistant/
├── backend/                    # Node.js/Express API server
│   ├── src/
│   │   ├── config/             # DB, Gemini config
│   │   ├── controllers/        # Route handlers
│   │   ├── middleware/         # Auth, upload, error handling
│   │   ├── models/            # Mongoose schemas
│   │   ├── routes/            # Express routes
│   │   └── app.js             # Express app setup
│   ├── uploads/               # Uploaded files
│   └── .env                   # Environment variables
├── frontend/
│   ├── student/               # React student app
│   │   └── src/
│   │       ├── components/    # All React components
│   │       ├── contexts/      # Auth, Theme contexts
│   │       ├── hooks/         # Custom hooks
│   │       ├── services/      # API services
│   │       └── styles/        # Global CSS
│   └── admin/                 # Angular admin panel
│       └── src/
│           ├── app/           # Angular components
│           ├── pipes/         # Custom pipes
│           ├── services/      # Admin API service
│           └── models/        # TypeScript interfaces
├── nginx/                     # Nginx config for deployment
├── docker-compose.yml         # Docker orchestration
└── Dockerfile                 # Multi-stage Docker build
```

## Features

### Authentication
- Login, Register, Forgot/Reset Password
- JWT-based authentication with bcrypt password hashing
- User profile management, change password

### Student Dashboard
- Statistics cards, activity charts (Recharts)
- Recent notes, study plans, quick actions

### AI Chat (Gemini API)
- Real-time chat interface with markdown support
- Code syntax highlighting, typing animation
- Chat history management (search, rename, delete)

### Study Notes
- Upload PDF, DOCX, TXT files with text extraction
- AI-powered summaries, search, filter, sort

### Quiz Generator
- AI generates multiple-choice quizzes on any topic
- Score tracking, answer review

### Flashcards
- AI-generated flashcard sets with flip animation
- Shuffle, navigation controls

### Study Planner
- AI generates personalized study plans with daily goals
- Weekly progress tracking, calendar view

### Admin Panel (Angular)
- Dashboard with statistics, user management
- Note/feedback moderation, analytics
- Angular Material UI with responsive design

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 7+
- Google Gemini API key

### 1. Backend Setup
```bash
cd backend
npm install
# Edit .env with your MongoDB URI and Gemini API key
npm run dev
```

### 2. React Frontend Setup
```bash
cd frontend/student
npm install
npm start
```

### 3. Angular Admin Setup
```bash
cd frontend/admin
npm install
npm start
```

### Docker Deployment
```bash
docker-compose up -d
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/profile | Get profile |
| PUT | /api/auth/profile | Update profile |
| GET/POST | /api/notes | CRUD notes |
| GET/POST | /api/chats | Chat management |
| POST | /api/chats/:id/message | Send AI message |
| POST | /api/quizzes/generate | Generate quiz |
| POST | /api/flashcards/generate | Generate flashcards |
| POST | /api/study-plans/generate | Generate study plan |
| GET | /api/admin/stats | Admin stats |

## Security

- JWT tokens with 7-day expiry
- bcrypt password hashing (12 salt rounds)
- Input validation on all endpoints
- Rate limiting (100 requests/15 min)
- CORS whitelisting
- Helmet security headers
- Role-based access (student/admin)
