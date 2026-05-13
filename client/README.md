# EduReach - Agentic College Chatbot

EduReach is a full-stack AI-powered college counseling platform built using React, TypeScript, Express, MongoDB, and LangChain.

The system combines Retrieval-Augmented Generation (RAG), vector embeddings, AI agents, and outbound AI calling to provide intelligent college-related assistance for students.

---

# Features

- JWT Authentication
- AI-powered conversational chatbot
- LangChain agent workflow
- RAG-based contextual responses
- Google Gemini integration
- MongoDB Atlas Vector Search
- Knowledge base embedding pipeline
- AI outbound counselor call support using Vapi.ai
- Responsive React frontend
- Secure backend APIs
- AI-powered student interaction workflow

---

# Tech Stack

## Frontend
- React 19
- TypeScript
- Vite
- Axios

## Backend
- Node.js
- Express
- TypeScript
- JWT Authentication

## AI / RAG
- LangChain
- Google Gemini
- Gemini Embeddings
- MongoDB Atlas Vector Search

## Database
- MongoDB Atlas

---

# Architecture

![Architecture](../project_assets/architecture/system_architecture.png)

---

# Screenshots

## Homepage
![Homepage](../project_assets/screenshots/homepage.png)

## Login Page
![Login](../project_assets/screenshots/loginpage.png)

## Chat Interface
![Chat Interface](../project_assets/screenshots/chat_interface.png)

## Call Popup
![Call Popup](../project_assets/screenshots/call_popup.png)

## Call Initiated
![Call Initiated](../project_assets/screenshots/call_initiated.png)

## Unlock Full Access
![Unlock Full Access](../project_assets/screenshots/unlock_full_access.png)

---

# Demo Video

Watch the complete project demo here:

https://drive.google.com/file/d/1SD6h6a6Nhg6bwme98Vu1_8WGGX91qJyj/view?usp=sharing

---

# Project Workflow

1. User authenticates using JWT authentication.
2. User interacts with the AI chatbot frontend.
3. Backend processes requests using LangChain agent workflows.
4. RAG pipeline retrieves relevant knowledge from vector database.
5. Google Gemini generates contextual responses.
6. Optional outbound AI counselor call triggered using Vapi.ai.

---

# Folder Structure

```text
edureach-platform/
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── knowledge-base/
│   └── package.json
│
├── project_assets/
│   ├── screenshots/
│   ├── architecture/
│   └── demo_video/
│
└── README.md


Backend Setup
cd server
npm install
npm run dev

Frontend Setup
cd client
npm install
npm run dev

Environment Variables

Create a .env file inside server/:

PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GOOGLE_API_KEY=your_google_api_key
VAPI_API_KEY=your_vapi_api_key
VAPI_ASSISTANT_ID=your_assistant_id
VAPI_PHONE_NUMBER_ID=your_phone_number_id

API Endpoints
Authentication
POST /api/auth/signup
POST /api/auth/login
Chat
POST /api/chat/message
Voice Call
POST /api/vapi/call
AI Components Used
LangChain Agent
Retrieval-Augmented Generation (RAG)
MongoDB Vector Search
Google Gemini LLM
Google Gemini Embeddings
Retrieval Tool Workflow
Security Features
JWT Authentication
Protected API routes
Password hashing
Environment variable protection
Future Improvements
Multi-agent workflows
Persistent conversational memory
Voice chatbot support
Admin analytics dashboard
Cloud deployment pipeline
Author

Meenakshi A S