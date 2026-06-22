// Set this to your deployed backend URL, e.g. "https://your-app.onrender.com/api"
// For local development with the backend running on port 5000, the default below works.
const API_BASE_URL = (function () {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
        return 'http://localhost:5000/api';
    }
    // ⚠️ Replace with your deployed backend URL after deploying the server.
    return 'https://YOUR-BACKEND-URL.onrender.com/api';
})();
