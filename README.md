# 🛡️ SafeSpace AI

### Your Digital Safety. Your Evidence. Your Control.

**SafeSpace AI** is an AI-powered digital safety platform designed to help women identify, understand, and respond to online harassment, cyberstalking, and threatening digital interactions.

The platform combines AI-powered message analysis with a secure evidence-management system, helping users recognize potential online threats, receive practical safety guidance, and preserve important digital evidence.

## 🚨 The Problem

Online harassment, cyberstalking, threatening messages, and digital abuse can make online spaces unsafe for women. Victims may struggle to identify threatening behavior, decide how to respond, or preserve evidence that could be useful when reporting incidents.

SafeSpace aims to make these challenges easier to manage through accessible AI-powered tools.

## 💡 Our Solution

SafeSpace AI brings together two core capabilities:

- **SafeSpace AI Analyzer:** Analyzes suspicious messages, identifies potentially harmful content, assesses risk levels, and provides safety recommendations.
- **EvidenceVault:** Helps users document online incidents and preserve relevant digital evidence with integrity verification.

## ✨ Key Features

### 🤖 AI-Powered Message Analysis
- Analyze suspicious messages and online interactions.
- Identify potentially harmful or abusive language.
- Categorize detected content.
- Estimate risk levels: Low, Medium, High, and Critical.
- Highlight suspicious phrases and explain analysis results.

### 🔐 EvidenceVault
- Create and manage incident records.
- Preserve message content and relevant incident details.
- Record platform information and source URLs.
- Generate SHA-256 hashes to help verify evidence integrity.
- Organize evidence under individual incidents.

### 🧭 AI Safety Assistant
- Provide practical safety recommendations.
- Suggest immediate actions when users encounter online threats.
- Offer account-security guidance.
- Help users understand possible responses to harassment.

### 👤 User Authentication
- User registration and login.
- Token-based authentication.
- Personalized access to the platform.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn, NumPy |
| Database | SQLAlchemy |
| Authentication | JWT, Passlib |
| Evidence Integrity | SHA-256 |

## 📁 Project Structure

```text
safespace/
├── backend/
│   ├── ml/
│   ├── routers/
│   ├── services/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── types.ts
│   ├── package.json
│   └── index.html
│
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

- Python
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/safespace-ai.git
cd safespace-ai
```

### 2. Set Up the Backend

```bash
cd backend

python -m venv venv
```

Activate the virtual environment on Windows:

```cmd
venv\Scripts\activate
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Start the backend:

```bash
python -m uvicorn main:app --reload --port 8000
```

Backend API:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 3. Set Up the Frontend

Open another terminal:

```bash
cd frontend

npm install
npm run dev
```

Open the frontend:

`http://localhost:5173`

## 🔒 Privacy and Security

SafeSpace is designed with digital safety and responsible evidence handling in mind.

- Authentication protects access to user accounts.
- SHA-256 hashes support evidence-integrity verification.
- Users should avoid sharing sensitive personal information unnecessarily.
- AI-generated risk assessments are supportive tools, not definitive legal judgments or guarantees of safety.

## 🎯 Project Vision

Our vision is to contribute to safer and more inclusive digital spaces where women can participate online with greater confidence, awareness, and control over their digital experiences.

**SafeSpace AI — Because everyone deserves to feel safe online.**

## ⚠️ Project Status

SafeSpace AI is currently under development. Features and implementation details may evolve as development progresses.

## 🤝 Contributing

Contributions, suggestions, and feedback are welcome. Feel free to open an issue or submit a pull request.

---

**Built with a commitment to safer digital spaces. ❤️**
