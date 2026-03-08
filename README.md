# PlacePrep – Placement Prediction & Skill Gap Analysis System

An AI-powered full-stack web application that analyzes resumes, predicts placement readiness, identifies skill gaps, conducts adaptive assessments, and provides structured learning roadmaps.

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, React Router, Chart.js |
| Backend | Node.js, Express.js |
| Database | MySQL + Sequelize ORM |
| AI | Google Gemini API |
| Auth | JWT + bcrypt |
| File Processing | pdf-parse, Tesseract.js (OCR) |

## 📁 Project Structure

```
├── server/                    # Backend
│   ├── config/db.js           # MySQL connection
│   ├── middleware/auth.js     # JWT middleware
│   ├── models/                # Sequelize models (User, Resume, SkillGap, Assessment, Progress)
│   ├── routes/                # API routes (auth, resume, skillgap, assessment, dashboard, roadmap)
│   ├── services/aiService.js  # Gemini AI integration
│   ├── migrations/schema.sql  # Database schema
│   └── server.js              # Entry point
├── client/                    # Frontend (React + Vite)
│   └── src/
│       ├── components/        # Navbar, ScoreGauge
│       ├── pages/             # 6 page components
│       ├── services/api.js    # API layer
│       └── context/           # Auth context
```

## 🚀 Setup

### 1. Database Setup
```sql
-- Run the schema file in MySQL
source server/migrations/schema.sql;
```

### 2. Configure Backend
Edit `server/config/db.js` – fill in your MySQL username and password:
```js
const sequelize = new Sequelize('placement_system', 'YOUR_USER', 'YOUR_PASSWORD', { ... });
```

Edit `server/services/aiService.js` – replace `FILL_API_KEY` with your Gemini API key.

### 3. Start Backend
```bash
cd server
npm install
npm start
```

### 4. Start Frontend
```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173

## 📊 Modules

1. **Placement Prediction** – Upload PDF/image resume → AI extracts skills → generate placement readiness score
2. **Skill Gap Analysis** – Compare detected skills with industry requirements → show missing/recommended skills
3. **Assessment System** – AI-generated quizzes based on skill gaps → grade answers → track progress
4. **Learning Roadmaps** – 5 career paths (Full Stack, Data Analyst, AI/ML, Cloud, Cybersecurity) with phased learning plans
5. **Dashboard** – Charts, graphs, score gauges tracking placement score, assessment performance, and skill progress

## 🎨 Design

- **Theme**: Sage & Emerald dark color palette
- **Fonts**: Outfit (headings) + Inter (body) via Google Fonts
- **Effects**: Glassmorphism, hover animations, gradient fills, animated gauges
- **Charts**: Line, Bar, and Doughnut via Chart.js
