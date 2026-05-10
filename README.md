# TaskFlow — Team Task Manager

A full-stack team collaboration tool with role-based access control, built with React, Node.js, Express, and MongoDB.

## Live Demo
- **Frontend:** https://your-app.vercel.app
- **Backend API:** https://your-api.railway.app

---

## Features

- **Authentication** — Secure JWT-based signup/login with password hashing
- **Role-Based Access** — Admin and Member roles with different permissions
- **Project Management** — Create, view, and manage projects with team members
- **Task Tracking** — Create, assign, and track tasks with status and priority
- **Dashboard Analytics** — Real-time stats: total, pending, in-progress, completed, overdue
- **Progress Visualization** — Circular progress chart per project
- **Responsive UI** — Clean, professional interface built with Tailwind CSS

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT, bcryptjs |
| Deployment | Vercel (frontend), Railway (backend) |

---

## Role Permissions

| Feature | Admin | Member |
|---------|-------|--------|
| Create Projects | ✅ | ❌ |
| Create Tasks | ✅ | ❌ |
| Assign Tasks | ✅ | ❌ |
| Update Task Status | ✅ | ✅ (own tasks) |
| View All Tasks | ✅ | ❌ (own only) |
| Manage Users | ✅ | ❌ |

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/projects | Get all projects |
| POST | /api/projects | Create project (Admin) |
| GET | /api/projects/:id | Get project details |
| PUT | /api/projects/:id | Update project (Admin) |
| DELETE | /api/projects/:id | Delete project (Admin) |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tasks | Get all tasks |
| POST | /api/tasks | Create task (Admin) |
| GET | /api/tasks/stats | Dashboard stats |
| GET | /api/tasks/:id | Get task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task (Admin) |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/users | Get all users (Admin) |
| PUT | /api/users/:id/role | Update user role (Admin) |

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in your MONGO_URI and JWT_SECRET
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api
npm run dev
```

---

## Deployment

### Backend → Railway
1. Push to GitHub
2. New Project on railway.app → Deploy from GitHub → Select backend folder
3. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `PORT=5000`

### Frontend → Vercel
1. Import GitHub repo on vercel.com
2. Set root directory to `frontend`
3. Add env variable: `VITE_API_URL=https://your-railway-url/api`

---

## Project Structure

```
team-task-manager/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
└── frontend/
    └── src/
        ├── pages/
        ├── components/
        ├── services/
        └── context/
```

---

## Author

Built as part of a full-stack assessment. Demonstrates REST API design, JWT authentication, role-based access control, and production deployment.
