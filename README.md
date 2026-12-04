# SUPER AI 🚀
### Your Intelligent AI Assistant Platform

SUPER AI is a multi-assistant AI web application that provides users with specialized AI assistants for different purposes, including fitness, career guidance, media, education, technology, and finance.

The application allows users to create accounts, log in securely, interact with AI assistants, and save their conversation history for future access.

---

## ✨ Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Multiple AI Assistants:** Six specialized AI assistants for different categories.
- **AI-Powered Conversations:** Uses Google Gemini API to generate intelligent responses.
- **Conversation History:** Stores conversations in MongoDB so users can continue previous chats.
- **User Profile:** View and update profile information.
- **Password Management:** Change passwords securely.
- **Password Visibility:** Show and hide password controls on login, registration, and profile pages.
- **Responsive Interface:** Modern dark-themed user interface.
- **Real-Time Communication:** Socket.IO integration for conversation update events.

---

## 🛠️ Technology Stack

### Frontend
- Next.js 14
- React 18
- Tailwind CSS
- JavaScript

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Socket.IO
- JSON Web Token (JWT)
- bcryptjs

### Artificial Intelligence
- Google Gemini API
- `@google/genai`

---

## 📁 Project Structure

```text
SUPER-AI/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.jsx
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   ├── profile/
│   │   │   └── bots/
│   │   ├── components/
│   │   │   └── Shell.jsx
│   │   └── lib/
│   │       ├── api.js
│   │       └── bots.js
│   ├── package.json
│   └── package-lock.json
│
├── backend/
│   ├── src/
│   │   ├── server.js
│   │   └── bots.js
│   ├── package.json
│   ├── package-lock.json
│   └── .env
│
└── README.md
```

*Note: The structure above highlights the main project files. Additional files may exist in the application.*

---

## 🤖 AI Assistants

SUPER AI currently includes six specialized assistants:

| Assistant | Purpose |
|---|---|
| Fitness Assistant | Fitness and workout guidance |
| Career Assistant | Career guidance and professional development |
| Media Assistant | Media and entertainment discussions |
| Education Assistant | Learning and educational support |
| Technology Assistant | Technology and programming assistance |
| Finance Assistant | General financial information and guidance |

Each assistant has its own system prompt to guide its responses.

---

## ⚙️ How SUPER AI Works

### 1. User Registration and Login
Users create an account with their name, email, and password.

The backend securely hashes passwords using bcryptjs and uses JWT tokens to authenticate users.

### 2. Dashboard
After logging in, users can access the dashboard and choose from the available AI assistants.

### 3. AI Assistant Selection
When a user selects an assistant, the frontend checks for an existing conversation. If one exists, it loads the saved conversation. Otherwise, it creates a new one.

### 4. Sending Messages
The frontend sends the user's message to the Express backend through the chat API.

### 5. Gemini AI Processing
The backend sends the message and the relevant assistant instructions to the Google Gemini API.

Gemini generates a response, which is returned to the backend.

### 6. Saving Conversations
User messages and AI responses are saved in MongoDB using Mongoose.

This allows users to reopen an assistant and continue their previous conversations.

### 7. Profile Management
Users can update their profile information and change their password through authenticated API endpoints.

---

## 🔌 Backend API Endpoints

The backend provides the following API endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend health |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get current user |
| PATCH | `/api/auth/profile` | Update profile |
| PATCH | `/api/auth/password` | Change password |
| GET | `/api/bots` | Get available assistants |
| GET | `/api/conversations` | Get user conversations |
| POST | `/api/conversations` | Create conversation |
| GET | `/api/conversations/:id` | Load conversation |
| DELETE | `/api/conversations/:id` | Delete conversation |
| POST | `/api/chat` | Send a message to an AI assistant |

Protected endpoints require a valid JWT token.

---

## 💻 Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js and npm
- MongoDB or a MongoDB Atlas account
- Google Gemini API key
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd SUPER-AI
```

Replace the repository URL with your actual GitHub repository URL.

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_configured_gemini_model
```

Use your own credentials. Never share or upload this file.

Start the backend:

```bash
npm run dev
```

### 3. Configure the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env.local` file inside the frontend folder:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

### 4. Open the Application

Visit:

```text
http://localhost:3000
```

The frontend should now connect to your backend running on port 5000.

---

## 🔐 Security

- Passwords are hashed before storage.
- JWT authentication protects user-specific endpoints.
- Users can access only their own conversations.
- API keys and database credentials must be stored in environment variables.
- Environment files must never be committed to GitHub.

---

## 🚀 Future Improvements

Potential future enhancements include:

- Cloud deployment
- More specialized AI assistants
- Improved chat interface
- AI conversation search
- File and image uploads
- Voice-based interaction
- Additional personalization features

---

## 👨‍💻 Development Status

**Project:** SUPER AI  
**Status:** Core application developed; deployment and final production testing pending.

---

## 📄 License

This project currently has no published license. All rights reserved unless a license is added by the project owner.
