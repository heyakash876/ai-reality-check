# AI Reality Check 🛡️

> **Don't blindly copy-paste.** Detect unsafe code, outdated advice, and security flaws *before* they break your production.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![AI](https://img.shields.io/badge/AI-Gemini%201.5%20Flash-magenta.svg)

**AI Reality Check** is a browser extension that acts as your second pair of eyes. By selecting any text (code snippets, tutorials, StackOverflow answers), it instantly scans for security vulnerabilities, outdated patterns, and best-practice violations using static analysis and Google Gemini AI.

---

## ✨ Features

-   🔍 **Hybrid Analysis**: Combines regex-based static analysis (for instant detection of things like `eval()`, API keys) with AI verification.
-   🧠 **Smart Context**: Uses **Google Gemini 2.5 Flash** to understand *why* a piece of advice might be dangerous in your specific context.
-   🚦 **Severity Grading**:
    -   🔴 **High**: Critical security flaws (XSS, Secrets, Man-in-the-Middle).
    -   🟠 **Medium**: Bad practices, outdated methods (var vs let/const).
    -   🟢 **Low**: Safe, or just general informational context.
-   🎨 **Premium Experience**: Pure "Glassmorphism" UI, smooth 60fps animations, dark mode by default.
-   🛡️ **Privacy Focused**: Only scans what you explicitly select.

---

## 🚀 Getting Started

### Prerequisites

-   Node.js (v18+)
-   A Google Gemini API Key (Get one [here](https://aistudio.google.com/))

### 1. Setup Backend (The Brain)

The backend handles the AI processing to keep your API key secure.

```bash
# Go to backend directory
cd backend

# Install dependencies
npm install

# Configure API Key
# Create a .env file and add: GEMINI_API_KEY=your_actual_key_here
echo "GEMINI_API_KEY=AIzaSy..." > .env

# Start the server
npm start
```

*You should see: `✅ AI Reality Check backend running on port 3001`*

### 2. Install Extension (The Eyes)

1.  Open Chrome and navigate to `chrome://extensions`.
2.  Enable **Developer mode** (top right toggle).
3.  Click **Load unpacked**.
4.  Select the `extension` folder from this project.

---

## 🎮 Usage

1.  **Find some text**: Go to any website (e.g., a tutorial, blog, or ChatGPT thread).
2.  **Select it**: Highlight a code snippet or a paragraph of text.
3.  **Watch Magic Happen**:
    -   A pulsing "Scanning..." indicator appears.
    -   Moments later, a beautiful popup explains if the text is safe or risky.
4.  **Copy/Dismiss**: Use the buttons to copy the *explanation* (to warn others!) or dismiss the popup.

---

## 🛠️ Tech Stack

-   **Frontend**: Vanilla JavaScript (ES6+), Shadow DOM (for style isolation), CSS3 Variables & Animations.
-   **Backend**: Node.js, Express, Google Gemini API (via `node-fetch`).
-   **Architecture**: Localhost communication between Extension (Content Script) -> Background Service Worker -> Node Backend.

---

## 🛡️ Example Detections

| Category | Example | Severity |
| :--- | :--- | :--- |
| **Security** | `eval(userInput)` | 🔴 HIGH |
| **Security** | `NODE_TLS_REJECT_UNAUTHORIZED = '0'` | 🔴 HIGH |
| **Secrets** | `AKIAIOSFODNN7EXAMPLE` (AWS Key) | 🔴 HIGH |
| **XSS** | `element.innerHTML = text` | 🟠 MEDIUM |

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

## 📄 License

[MIT](LICENSE)
