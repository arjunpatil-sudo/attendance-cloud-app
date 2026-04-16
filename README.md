# Cloud-Based Attendance Management and Reporting System

A Firebase-based mini project for Cloud Computing Lab built with React + Vite.

## Features
- Admin and student login using Firebase Authentication
- Add student profiles linked to Firebase Auth UIDs
- Add subjects class-wise
- Mark attendance by class, subject, and date
- Duplicate attendance prevention for the same student + subject + date
- Admin dashboard with live statistics
- Attendance report page with filters and percentages
- Student dashboard with overall and subject-wise attendance percentage
- Ready for Firebase Hosting deployment

## Cloud Services Used
- Firebase Authentication
- Cloud Firestore
- Firebase Hosting

## Tech Stack
- React
- Vite
- Firebase
- React Router DOM
- CSS

## Project Structure
```text
src/
  components/
  context/
  pages/
  services/
  firebase.js
  App.jsx
  main.jsx
```

## Firebase Setup
1. Create a Firebase project.
2. Add a web app and copy the config values.
3. Enable **Authentication > Email/Password**.
4. Enable **Firestore Database**.
5. Copy `.env.example` to `.env` and paste your Firebase values.

Example `.env` file:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## Firestore Collections
### `users`
Document ID must be the Firebase Authentication UID.

Admin example:
```text
uid: ADMIN_UID
name: Admin
email: admin@gmail.com
role: admin
rollNo: ADMIN001
className: TYIT A2
```

Student example:
```text
uid: STUDENT_UID
name: Arjun Patil
email: student@gmail.com
role: student
rollNo: 16010423121
className: TYIT A2
```

### `subjects`
```text
subjectName: Cloud Computing
facultyName: Prof. XYZ
className: TYIT A2
```

### `attendance`
Created automatically when admin saves attendance.

## Local Run
```bash
npm install
npm run dev
```

## Build for Production
```bash
npm run build
```

## Firebase Hosting Deployment
Install Firebase CLI if needed:
```bash
npm install -g firebase-tools
```

Login and initialize hosting:
```bash
firebase login
firebase init hosting
```

Select:
- existing Firebase project
- public directory: `dist`
- single-page app: `Yes`

Then deploy:
```bash
npm run build
firebase deploy
```

## GitHub Upload
Create `.gitignore` with:
```gitignore
node_modules
dist
.env
.firebase
```

Commands:
```bash
git init
git add .
git commit -m "Initial commit - attendance cloud app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/attendance-cloud-app.git
git push -u origin main
```

## Demo Flow for Professor
1. Login as admin
2. Show dashboard statistics
3. Add subject
4. Add student
5. Mark attendance
6. Open report page
7. Logout and login as student
8. Show attendance percentage and subject-wise progress

## Important Note
This project needs your own Firebase project keys to run login and database operations.
