# 🍳 Recipe Book

A full-stack personal recipe manager built with the **MERN stack** (MongoDB, Express, React, Node.js). Save recipes, scale servings live, auto-generate shopping lists, get instant nutrition estimates, and share recipes publicly with a link.

![MERN](https://img.shields.io/badge/stack-MERN-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

**Live demo:** _add your deployed frontend URL here after deploying_
**API:** _add your deployed backend URL here after deploying_

> 📘 Want the deep dive? See [`PROJECT_EXPLANATION.md`](./PROJECT_EXPLANATION.md) (full setup + every file explained) and [`INTERVIEW_QUESTIONS.md`](./INTERVIEW_QUESTIONS.md) (50 Q&As about this project).

## ✨ Features

- 🔐 Signup / login with JWT-based auth
- 📝 Create, edit, delete recipes with photo upload (Cloudinary)
- 🔍 Search and multi-tag (AND) filtering
- ⭐ Favorite recipes
- ⚖️ Live serving-size scaler — ingredient quantities recalculate instantly
- 🧾 Shopping list generator — merges ingredients across several recipes
- 🥗 Automatic nutrition estimate per serving (local dataset, no external API)
- 🔗 Public recipe sharing via a unique link — no login required to view
- 🌍 Public "Discover" feed of everyone's shared recipes
- ⏱️ Prep/cook time and difficulty tags

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Axios, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB Atlas (via Mongoose) |
| Auth | JWT + bcrypt.js |
| Image uploads | Cloudinary + Multer |
| Deployment | Vercel (frontend) + Render (backend) |

## 📁 Project Structure

```
recipe-book/
├── backend/     Express API (routes, models, middleware)
└── frontend/    React app (Vite)
```

## 🚀 Quick Start (local)

### 1. MongoDB Atlas
Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas), copy the connection string, allow network access, and create a database user.

### 2. Cloudinary
Create a free account at [cloudinary.com](https://cloudinary.com) and copy your **Cloud Name**, **API Key**, and **API Secret** from the dashboard.

### 3. Backend

```bash
cd backend
cp .env.example .env     # fill in your MongoDB/Cloudinary values
npm install
npm run dev
```

Runs on **http://localhost:5001**

### 4. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Runs on **http://localhost:5173**

### 5. Use it

Sign up → add a recipe → adjust servings and watch quantities scale → build a shopping list from several recipes → share a recipe publicly and view it via its link.

## ☁️ Deployment

See the **Deployment** section in [`PROJECT_EXPLANATION.md`](./PROJECT_EXPLANATION.md) for the full, step-by-step guide to deploying the backend to **Render** and the frontend to **Vercel**, including every environment variable to set.

## 📄 License

MIT — feel free to use this as a learning reference or portfolio base.
