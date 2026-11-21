# MathLab

A collaborative mathematics learning platform connecting students with verified teachers. Students explore lessons from multiple instructors on the same topic; teachers contribute video lessons and educational content after administrative verification.

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green.svg)](https://www.mongodb.com/atlas)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Description

MathLab is a full-stack e-learning platform with a React frontend and a Node.js/Express backend. It supports role-based access for students, teachers, and administrators, real-time updates via WebSocket, and media storage through Cloudinary.

## Features

### For Students

- Browse lessons by subject, difficulty level, or teacher
- Advanced search and filtering
- Follow favorite teachers and track progress
- Interactive mathematical visualizations
- Engage with lesson content through comments

### For Teachers

- Upload video lessons with rich descriptions
- Create structured content with SVG illustrations
- Track student engagement and feedback
- Organize content by mathematics topic

### For Administrators

- Verify teacher applications before publishing
- Moderate content and user accounts
- Manage categories and subjects

## Requirements

- Node.js >= 18
- MongoDB Atlas account
- Cloudinary account (for video and image uploads)

## Installation

```bash
git clone https://github.com/NGeff/mathlab.git
cd mathlab
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

Create a `.env` file in the project root:

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mathlab?retryWrites=true&w=majority

JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

ADMIN_EMAIL=admin@mathlab.com
ADMIN_PASSWORD=SecureAdminPassword123!
ADMIN_NAME=System Administrator

CLIENT_URL=http://localhost:5173

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

MAX_FILE_SIZE=104857600
```

## Usage

Start the backend:

```bash
npm run dev:server
```

Start the frontend:

```bash
npm run dev:client
```

Or run both concurrently:

```bash
npm run dev
```

The client runs at `http://localhost:5173` and the API at `http://localhost:5000`.

Build the frontend for production:

```bash
npm run build
```

Seed the database:

```bash
npm run seed
```

Run tests:

```bash
npm test
```

Run lint:

```bash
npm run lint
```

## Project Structure

```
mathlab/
├── .env.example
├── package.json
├── server/
│   ├── package.json
│   ├── app.js
│   ├── server.js
│   ├── migrate.js
│   ├── socket.js
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── seeds/
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── components/
        ├── pages/
        ├── services/
        └── App.js
```

## License

MIT © NGeff
