````markdown
# 🤖 AI Mock Interview Platform

An **AI-powered platform** designed to help users practice for technical interviews.  
This full-stack application, built with **React**, **Firebase**, and **Google's Gemini AI**, allows users to create mock interviews, answer questions using their **voice and webcam**, and receive **instant, detailed feedback** on their performance.

---

## 🚀 Live Demo & Repository

**Hosted App:** [https://gen-lang-client-0534725440.web.app/](https://gen-lang-client-0534725440.web.app/)  
**GitHub Repository:** [https://github.com/ayushi07072003/ai-based-mock-interview](https://github.com/ayushi07072003/ai-based-mock-interview)

---

## 🛠️ Getting Started

To run this project locally, follow these steps:

### 1. Clone the repository:
```bash
git clone https://github.com/ayushi07072003/ai-based-mock-interview
````

### 2. Navigate to the project directory:

```bash
cd your-repo-name
```

### 3. Install dependencies:

```bash
npm install
```

### 4. Create a `.env.local` file in the root and add your API keys:

```
VITE_GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
VITE_CLERK_PUBLISHABLE_KEY=YOUR_CLERK_KEY_HERE

# Firebase Config
VITE_FIREBASE_API_KEY=your_firebase_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id_here
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id_here
VITE_FIREBASE_APP_ID=your_app_id_here
```

### 5. Run the development server:

```bash
npm run dev
```

---

## 📝 Table of Contents

* [Core Features](#-core-features)
* [Screenshots](#-screenshots-and-recordings)
* [Architecture and State Management](#️-architecture-and-state-management)
* [AI Prompts & Refinements](#-ai-prompts--refinements)
* [Backend Setup & API](#-backend-setup--api)
* [Bonus Features](#-bonus-features)
* [Known Issues and Improvements](#️-known-issues-and-potential-improvements)
* [Troubleshooting & Tips](#-troubleshooting--tips)

---

## ✨ Core Features

* **User Authentication:** Secure sign-up and sign-in using Clerk.
* **Custom Interview Creation:** Users can define job roles, descriptions, and required skills to generate tailored interviews.
* **AI Question Generation:** Gemini AI generates relevant technical questions based on user input.
* **Interactive Interview UI:** Clean interface with webcam and microphone support for recording answers.
* **Text-to-Speech:** Questions are read aloud for a more realistic interview experience.
* **AI-Powered Feedback:** Instant, detailed feedback on answers with scores for technical skill, communication, and problem-solving.
* **Interview Dashboard:** View, manage, and review all past interviews and feedback.

---

## 🖼️ Screenshots and Recordings

Include screenshots for the following screens:

* `screenshots/dashboard.png` — Dashboard listing interviews
* `screenshots/new-interview.png` — New Interview form (with multiple skills)
* `screenshots/interview-running.png` — Interview UI while recording (mic + video preview)
* `screenshots/feedback-page.png` — Feedback page with overall scores and per-question detail

---

## 🏛️ Architecture and State Management

The application is designed as a **modern, serverless single-page application (SPA)**.

### Frontend

* Built with **React + TypeScript** using **Vite**.
* UI components from **shadcn/ui** and styled with **Tailwind CSS**.

### Backend

* **Firebase Firestore** stores user data, interviews, answers, and feedback.
* Serverless approach ensures scalability and easy deployment.

### Authentication

* **Clerk** handles secure authentication and user management.

### AI Integration

* The client communicates directly with **Google Gemini API**.
* A fallback system ensures functionality in **demo mode** without an API key.

### State Management

* **Local Component State:** Managed via React hooks (`useState`, etc.).
* **Server-Side State:** Persisted in Firestore, fetched/mutated asynchronously.
* No global state manager (Redux/Zustand) required for this scope.

---

## 🧠 AI Prompts & Refinements

Success in this project hinged on **effective prompt engineering** to ensure structured AI responses.

### AI Question Generation Prompt

```
You are an expert interviewer. Generate {n} unique {interviewType} interview questions for a {experienceLevel} position.

Job Description: {jobDescription}
Key Requirements: {requirements}
Skills: {skills}

Return a JSON array of objects with fields:
text, focusSkill, type, difficulty, category, timeLimit.
```

### AI Feedback Generation Prompt

```
You are an expert interviewer. Provide JSON feedback for the candidate's answer including:
overallScore, technicalScore, communicationScore, problemSolvingScore,
strengths (array), weaknesses (array), suggestions (array), detailedFeedback.

Context:
Position: {experienceLevel}
Job Description: {jobDescription}
Question: {question}
Answer: {answer}
```

---

## 🔧 Backend Setup & API

The backend is **fully serverless**, leveraging **Firebase Firestore** for persistence.

### Firestore Collections:

* **interviews** — Stores interview definitions and AI-generated questions.
* **answers** — Contains user-submitted answers linked to users and questions.
* **feedback** — Holds AI-generated feedback and scores.

All interactions use **async service functions** secured with **Firestore Security Rules** restricting access to authenticated users.

---

## ⭐ Bonus Features

* **Webcam Integration:** Adds realism by allowing users to see themselves during interviews.
* **Text-to-Speech:** Questions are read aloud for immersive experience.
* **Rich Feedback UI:** Progress bars and expandable accordions make feedback easy to read.
* **Comprehensive Demo Mode:** Fully functional app even without an API key.

---

## ⚠️ Known Issues and Potential Improvements

* **Firestore Composite Index Errors:** Some queries may need manual composite indexes in Firebase.
* **Browser Compatibility:** The Web Speech API may not work on all browsers; a text input fallback is planned.

### Future Roadmap

* Add **user profile page** to track progress.
* Move AI calls to **serverless functions** for better security.
* Implement **end-to-end tests** with Cypress.

---

## 💡 Troubleshooting & Tips

* **Page Not Found After Deploy:** Configure SPA rewrite rules to serve `index.html` for all routes.
* **"The query requires an index" Error:** Use the Firebase console link to create it automatically.
* **Sign-In Issues:** Ensure your app’s domain is added in Clerk’s allowed origins and redirect URLs.

---

```
```
