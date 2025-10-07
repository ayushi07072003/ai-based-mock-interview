🤖 AI Mock Interview Platform
An AI-powered platform designed to help users practice for technical interviews. This full-stack application, built with React, Firebase, and Google's Gemini AI, allows users to create mock interviews, answer questions using their voice and webcam, and receive instant, detailed feedback on their performance.

🚀 Live Demo & Repository
Hosted Link: https://gen-lang-client-0534725440.web.app/


GitHub Repository: https://github.com/ayushi07072003/ai-based-mock-interview

🛠️ Getting Started
To run this project locally, follow these steps:

Clone the repository:

Bash

git clone https://github.com/ayushi07072003/ai-based-mock-interview
Navigate to the project directory:

Bash

cd your-repo-name
Install dependencies:

Bash

npm install

Create a .env.local file in the root and add your API keys:

VITE_GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
VITE_CLERK_PUBLISHABLE_KEY=YOUR_CLERK_KEY_HERE

# Add your Firebase config keys here

VITE_FIREBASE_API_KEY=your_firebase_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id_here
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id_here
VITE_FIREBASE_APP_ID=your_app_id_here
Run the development server:

Bash

npm run dev
📝 Table of Contents
    Core Features

    Screenshots

    Architecture and State Management

    AI Prompts & Refinements

    Backend Setup & API

    Bonus Features

    Known Issues and Improvements

    Troubleshooting & Tips

✨ Core Features
    User Authentication: Secure sign-up and sign-in using Clerk.

    Custom Interview Creation: Users can define job roles, descriptions, and required skills to generate tailored interviews.

    AI Question Generation: Google's Gemini AI generates relevant technical questions based on user input.

    Interactive Interview UI: A clean interface with webcam and microphone support for recording answers.

    Text-to-Speech: Questions are read aloud for a more realistic interview experience.

    AI-Powered Feedback: Instant, detailed feedback on answers, with scores for technical skill, communication, and problem-solving.

    Interview Dashboard: View, manage, and review all past interviews and feedback.

## Screenshots and recordings

Include screenshots for the following screens (suggested filenames):

- `screenshots/dashboard.png` — Dashboard listing interviews

- `screenshots/new-interview.png` — New Interview form (showing multiple skills)

- `screenshots/interview-running.png` — Interview UI while recording (mic + video preview)

- `screenshots/feedback-page.png` — Feedback page with overall scores and per-question detail

🏛️ Architecture and State Management
The application is designed as a modern, serverless single-page application (SPA).

Frontend (Client): A single-page application built with React and TypeScript, bootstrapped with Vite. The UI is composed of components from shadcn/ui and styled with Tailwind CSS.

Backend: Firebase Firestore serves as the backend database for persisting user data, interviews, answers, and feedback. This serverless approach simplifies deployment and scaling.

Authentication: User authentication is handled by Clerk, which provides a secure and easy-to-implement solution.

AI Integration: The client communicates directly with the Google Gemini API. A robust fallback system ensures the app is fully functional in a demo mode without an API key.

State Management Choices
Local Component State: The majority of the UI state (e.g., form inputs, modal visibility, recording status) is managed locally within components using React hooks like useState. This keeps components self-contained and reduces complexity.

Server-Side State (Firestore): All persistent data is treated as server state. Data is fetched on page load and mutated via asynchronous functions that call Firebase, with UI loading states handled accordingly.

Why Not a Global State Manager? For this application's scope, a global state manager like Redux or Zustand was unnecessary. The data flow is primarily scoped to individual pages or fetched directly from the server, avoiding the need for complex global state synchronization.

🧠 AI Prompts & Refinements
Success in this project hinged on effective prompt engineering to ensure consistent and structured AI output.

AI Question Generation Prompt
The prompt was refined to be highly specific and request a structured JSON output, which is crucial for parsing the response reliably in the application.

You are an expert interviewer. Generate {n} unique {interviewType} interview questions for a {experienceLevel} position.

Job Description:
{jobDescription}

Key Requirements:
{requirements}

Skills:
{skills}

Return a JSON array of objects with fields: text, focusSkill, type, difficulty, category, timeLimit.
AI Feedback Generation Prompt
The feedback prompt analyzes a user's answer in context, providing a multi-faceted scoring breakdown.

You are an expert interviewer. Provide JSON feedback for the candidate's answer including overallScore, technicalScore, communicationScore, problemSolvingScore, strengths (array), weaknesses (array), suggestions (array), detailedFeedback.

Context:
Position: {experienceLevel}
Job Description: {jobDescription}
...
Question: {question}
Answer: {answer}
Development Troubleshooting
Tailwind CSS Not Applying: The initial setup failed because the content path in tailwind.config.js was incorrect. It was fixed by ensuring the path (./src/**/*.{js,ts,jsx,tsx}) correctly covered all component files where Tailwind classes were used.

Gemini API Integration:

API Key Undefined: The app couldn't read the API key because Vite requires client-side environment variables to be prefixed with VITE_. Renaming the key to VITE_GEMINI_API_KEY and accessing it via import.meta.env solved this.

API Errors: The API initially returned errors due to its content safety filters. The solution was to implement robust try...catch blocks and a fallback to pre-defined demo questions, ensuring the application remains stable and usable even if an AI call fails.

🔧 Backend Setup & API
The backend is fully serverless, leveraging Firebase Firestore for data persistence.

interviews collection: Stores interview definitions and the array of AI-generated questions.

answers collection: Contains user-submitted answers linked to a user and question.

feedback collection: Holds the detailed AI-generated feedback for each answer.

All Firestore interactions are handled through async service functions and secured with Firestore Security Rules that restrict data access to the authenticated owner.

⭐ Bonus Features
Beyond the core requirements, this project includes several extra features to enhance the user experience:

Webcam Integration: Users can see themselves during the interview, simulating a real video call and adding to the realism.

Text-to-Speech: Questions are read aloud to the user, allowing them to focus on formulating their thoughts rather than reading.

Rich Feedback UI: Feedback is broken down into multiple scores and displayed with progress bars and expandable accordions for easy digestion.

Comprehensive Demo Mode: The application is fully functional without an AI API key, using a sophisticated fallback system for a seamless demo.

⚠️ Known Issues and Potential Improvements
Firestore Composite Index Errors: Certain complex queries may require manual creation of a composite index in the Firebase Console. The app currently falls back to less efficient client-side filtering.

Browser Compatibility: The Web Speech API for voice-to-text is not supported in all browsers. A graceful fallback to a text input field would improve accessibility.

Future Roadmap:

Implement a user profile page to track progress over time.

Move AI calls to a serverless function for better security and key management.

Add end-to-end tests with a framework like Cypress.

💡 Troubleshooting & Tips
Page Not Found After Deploy: Ensure your hosting provider is configured for a Single Page Application (SPA) with a rewrite rule to serve index.html for all routes.

"The query requires an index" Error: Follow the link in the browser console's error message to automatically create the required index in the Firebase console.

Sign-In Issues: Double-check that your application's domain is listed in the allowed origins and redirect URLs in your Clerk dashboard.