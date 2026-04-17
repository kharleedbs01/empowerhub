# 🇳🇬 EmpowerHub — Nigeria Youth Empowerment Portal

A full-stack web application for managing Nigerian government youth empowerment programs, skill acquisition opportunities, and job placements.

---

## 📁 Project Structure

```
EmpowerHub/
├── backend/                  # Node.js + Express API
│   ├── config/
│   │   └── db.js             # MongoDB connection
│   ├── middleware/
│   │   └── auth.js           # JWT auth + role middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Program.js
│   │   ├── Application.js
│   │   └── Announcement.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── programs.js
│   │   ├── applications.js
│   │   ├── users.js
│   │   └── announcements.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/                 # React.js App
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── Footer.js
│   │   │   ├── Sidebar.js
│   │   │   └── ProgramCard.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── About.js
│   │   │   ├── Contact.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── user/
│   │   │   │   ├── UserDashboard.js
│   │   │   │   ├── Programs.js
│   │   │   │   ├── ProgramDetails.js
│   │   │   │   ├── ApplyPage.js
│   │   │   │   └── MyApplications.js
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.js
│   │   │       ├── AddProgram.js
│   │   │       ├── ManagePrograms.js
│   │   │       ├── ApplicationsReview.js
│   │   │       ├── Announcements.js
│   │   │       └── ManageUsers.js
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
│
├── seed.js                   # Database seeder
└── README.md
```

---

## ⚙️ Prerequisites

Make sure you have installed:
- [Node.js](https://nodejs.org/) v16+ and npm
- [MongoDB](https://www.mongodb.com/try/download/community) (local) OR a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cloud URI

---

## 🚀 Setup Instructions

### 1. Clone / Extract the Project

```bash
cd EmpowerHub
```

### 2. Setup the Backend

```bash
cd backend
npm install
```

Edit `backend/.env` if needed (defaults work for local MongoDB):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/empowerhub
JWT_SECRET=empowerhub_super_secret_jwt_key_2024
NODE_ENV=development
```

### 3. Setup the Frontend

```bash
cd ../frontend
npm install
```

### 4. Seed the Database (Recommended)

From the root `EmpowerHub/` directory:

```bash
node seed.js
```

This creates:
- **Admin:** `admin@empowerhub.gov.ng` / `password123`
- **User:** `user@example.com` / `password123`
- **6 sample programs** across all categories

---

## ▶️ Running the Application

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev     # uses nodemon (hot reload)
# or
npm start       # production mode
```
Backend runs on: http://localhost:5000

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
```
Frontend runs on: http://localhost:3000

---

## 🔗 API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Auth | Get current user |
| GET | `/api/programs` | Public | List all programs |
| GET | `/api/programs/:id` | Public | Get program by ID |
| POST | `/api/programs` | Admin | Create program |
| PUT | `/api/programs/:id` | Admin | Update program |
| DELETE | `/api/programs/:id` | Admin | Delete program |
| GET | `/api/applications` | Auth | Get applications (own or all for admin) |
| POST | `/api/applications` | Auth | Submit application |
| PUT | `/api/applications/:id` | Admin | Approve / reject |
| GET | `/api/users` | Admin | List all users |
| PUT | `/api/users/:id/toggle-status` | Admin | Activate/deactivate user |
| GET | `/api/announcements` | Public | Get published announcements |
| POST | `/api/announcements` | Admin | Create announcement |
| DELETE | `/api/announcements/:id` | Admin | Delete announcement |

---

## 🔐 Default Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@empowerhub.gov.ng | password123 |
| User | user@example.com | password123 |

---

## 🎨 Features

### Public Pages
- ✅ Home page with hero, categories, featured programs
- ✅ Programs listing with search & category filter
- ✅ Program detail page
- ✅ About page
- ✅ Contact page

### User (Applicant) Features
- ✅ Register / Login with JWT
- ✅ User dashboard with application stats
- ✅ Browse and search programs
- ✅ Apply to programs with motivation statement
- ✅ Track application status (pending/approved/rejected)
- ✅ View admin notes/feedback on applications

### Admin Features
- ✅ Admin dashboard with platform-wide statistics
- ✅ Create, edit, delete, activate/deactivate programs
- ✅ Review applications (approve/reject/keep pending)
- ✅ Add admin notes to applications
- ✅ Manage users (view, activate/deactivate)
- ✅ Post and delete announcements (shown on homepage)

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, React Router v6 |
| State | React Context API + Hooks |
| HTTP | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Notifications | react-hot-toast |
| Fonts | Playfair Display + DM Sans (Google Fonts) |
| Styling | Custom CSS (no framework) |

---

## 📦 Build for Production

**Backend:**
```bash
cd backend
NODE_ENV=production npm start
```

**Frontend:**
```bash
cd frontend
npm run build
```
The `build/` folder can be served by Nginx, Apache, or any static host.

---

## 🌍 Deployment Notes

- Set `MONGO_URI` to your MongoDB Atlas URI for cloud deployment
- Change `JWT_SECRET` to a strong random string in production
- Update the `proxy` in `frontend/package.json` or configure CORS for your domain
- Serve the React build with Express for a single-server deployment

---

Built with ❤️ for Nigerian Youth Empowerment
