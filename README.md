# 🧮 MathLab

<div align="center">

![MathLab Logo](./client/public/logo.svg)

**A modern, collaborative mathematics learning platform**

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green.svg)](https://www.mongodb.com/atlas)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[Features](#features) • [Installation](#installation) • [Configuration](#configuration) • [Usage](#usage) • [API](#api-documentation) • [Contributing](#contributing)

</div>

---

## 📖 Overview

MathLab is a comprehensive educational platform designed to connect mathematics students with verified teachers. Students can explore lessons from multiple instructors on the same topic, while teachers can contribute video lessons and educational content after administrative verification.

## ✨ Features

### For Students
- 📚 Browse lessons by subject, difficulty level, or teacher
- 🔍 Advanced search and filtering capabilities
- 👨‍🏫 Follow favorite teachers and track progress
- 📊 Interactive mathematical visualizations and examples
- 💬 Engage with lesson content through comments

### For Teachers
- 🎥 Upload video lessons with rich descriptions
- 📝 Create structured content with SVG illustrations
- 📈 Track student engagement and feedback
- 🏷️ Organize content by mathematical subjects

### For Administrators
- ✅ Verify teacher credentials and applications
- 👥 Manage users and permissions
- 📊 Platform analytics and monitoring
- 🛡️ Content moderation tools

## 🏗️ Project Structure

```
mathlab/
├── client/                    # React frontend
│   ├── public/
│   │   ├── logo.svg
│   │   └── index.html
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── common/        # Buttons, inputs, cards
│   │   │   ├── layout/        # Header, footer, sidebar
│   │   │   ├── lessons/       # Lesson-related components
│   │   │   ├── math/          # SVG math visualizations
│   │   │   └── auth/          # Authentication components
│   │   ├── pages/             # Route pages
│   │   ├── hooks/             # Custom React hooks
│   │   ├── context/           # React context providers
│   │   ├── services/          # API service functions
│   │   ├── utils/             # Utility functions
│   │   ├── styles/            # Global styles and themes
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── server/                    # Node.js backend
│   ├── config/                # Configuration files
│   │   ├── database.js
│   │   ├── cloudinary.js
│   │   └── constants.js
│   ├── controllers/           # Route controllers
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── lessonController.js
│   │   ├── subjectController.js
│   │   └── adminController.js
│   ├── middleware/            # Express middleware
│   │   ├── auth.js
│   │   ├── upload.js
│   │   ├── validation.js
│   │   └── errorHandler.js
│   ├── models/                # Mongoose models
│   │   ├── User.js
│   │   ├── Lesson.js
│   │   ├── Subject.js
│   │   └── Comment.js
│   ├── routes/                # API routes
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── lessons.js
│   │   ├── subjects.js
│   │   └── admin.js
│   ├── services/              # Business logic
│   ├── utils/                 # Utility functions
│   ├── seeds/                 # Database seeders
│   │   └── subjects.js
│   ├── app.js
│   └── server.js
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## 🚀 Installation

### Prerequisites

- Node.js 18+ and npm
- MongoDB Atlas account (free tier available)
- Cloudinary account for video storage (free tier available)

### Step 1: Clone the Repository

```bash
git clone https://github.com/NGeff/mathlab.git
cd mathlab
```

### Step 2: Install Dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### Step 3: Environment Configuration

Create `.env` file in the `server` directory:

```env
# Server
NODE_ENV=development
PORT=5000

# MongoDB Atlas
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/mathlab

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# Cloudinary (for video uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Admin Setup (first admin account)
ADMIN_EMAIL=admin@mathlab.com
ADMIN_PASSWORD=SecurePassword123!
```

### Step 4: Database Setup

```bash
# Seed the database with initial subjects
cd server
npm run seed
```

### Step 5: Start the Application

```bash
# Development mode (from root directory)
npm run dev

# Or start separately:
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm run dev
```

The application will be available at:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

## ⚙️ Configuration

### MongoDB Atlas Setup

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster (free tier M0)
3. Create a database user with read/write permissions
4. Whitelist your IP address (or allow access from anywhere for development)
5. Get your connection string and add it to `.env`

### Cloudinary Setup

1. Create a free account at [Cloudinary](https://cloudinary.com/)
2. Navigate to Dashboard to find your credentials
3. Add credentials to `.env` file

## 📋 Usage

### User Registration Flow

```
┌─────────────────┐
│  Landing Page   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Sign Up Form   │
│  - Name         │
│  - Email        │
│  - Password     │
│  - Role Select  │
└────────┬────────┘
         │
         ▼
    ┌────┴────┐
    │  Role?  │
    └────┬────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌───────┐ ┌───────────┐
│Student│ │  Teacher  │
│ Ready │ │  Pending  │
└───────┘ └─────┬─────┘
                │
                ▼
        ┌───────────────┐
        │Admin Reviews  │
        │ Application   │
        └───────┬───────┘
                │
           ┌────┴────┐
           │Approved?│
           └────┬────┘
                │
        ┌───────┴───────┐
        ▼               ▼
   ┌────────┐    ┌──────────┐
   │Verified│    │ Rejected │
   │Teacher │    │  Email   │
   └────────┘    └──────────┘
```

### Teacher Verification Process

1. User registers selecting "Teacher" role
2. Account created with `verified: false` status
3. Admin receives notification of pending verification
4. Admin reviews teacher credentials/qualifications
5. Admin approves or rejects the application
6. Teacher receives email notification of decision
7. Approved teachers can create and upload lessons

### Creating a Lesson (Verified Teachers)

1. Navigate to Dashboard → Create Lesson
2. Fill in lesson details:
   - Title and description
   - Select mathematical subject
   - Choose difficulty level (Beginner/Intermediate/Advanced)
   - Upload video file or provide URL
   - Add thumbnail image
3. Add interactive examples and SVG visualizations
4. Preview and publish

## 📡 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/logout` | Logout user |

### Lesson Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/lessons` | Get all lessons (with filters) |
| GET | `/api/lessons/:id` | Get single lesson |
| POST | `/api/lessons` | Create lesson (verified teachers) |
| PUT | `/api/lessons/:id` | Update lesson (owner only) |
| DELETE | `/api/lessons/:id` | Delete lesson (owner/admin) |

### Subject Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/subjects` | Get all subjects |
| GET | `/api/subjects/:id/lessons` | Get lessons by subject |

### Admin Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/pending-teachers` | Get pending verifications |
| PUT | `/api/admin/verify-teacher/:id` | Approve/reject teacher |
| GET | `/api/admin/stats` | Platform statistics |

### Query Parameters

**Filtering Lessons:**
```
GET /api/lessons?subject=algebra&difficulty=beginner&teacher=userId&search=equations
```

## 🎨 Mathematical Visualizations

MathLab includes a library of SVG-based mathematical visualizations:

- **Geometry**: Triangles, circles, polygons with measurements
- **Algebra**: Function graphs, equation illustrations
- **Calculus**: Derivative/integral visual explanations
- **Statistics**: Charts, distributions, probability trees

These components are located in `client/src/components/math/` and can be easily extended.

## 🛡️ Security Features

- JWT-based authentication with secure httpOnly cookies
- Password hashing with bcrypt (12 rounds)
- Input validation and sanitization
- Rate limiting on API endpoints
- CORS configuration
- File upload validation and size limits
- XSS protection headers

## 🧪 Testing

```bash
# Run backend tests
cd server && npm test

# Run frontend tests
cd client && npm test

# Run all tests
npm test
```

## 📦 Deployment

### Production Build

```bash
# Build frontend
cd client && npm run build

# The server serves the built frontend in production
NODE_ENV=production npm start
```

### Environment Variables for Production

Ensure all environment variables are set in your production environment with secure values, especially:
- `JWT_SECRET`: Use a strong, unique secret
- `MONGODB_URI`: Use a production database
- `NODE_ENV`: Set to `production`

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Code Style

- Use ESLint and Prettier configurations provided
- Follow existing code patterns
- Write meaningful commit messages
- Add tests for new features

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**NGeff**

- GitHub: [@NGeff](https://github.com/NGeff)

## 🙏 Acknowledgments

- [React](https://reactjs.org/) - Frontend framework
- [Node.js](https://nodejs.org/) - Backend runtime
- [MongoDB](https://www.mongodb.com/) - Database
- [Cloudinary](https://cloudinary.com/) - Media storage
- [Lucide Icons](https://lucide.dev/) - Icon library

---

<div align="center">
Made with ❤️ for mathematics education
</div>