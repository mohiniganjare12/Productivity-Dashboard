function showToast(message, icon = 'ri-checkbox-circle-line') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="${icon}"></i><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 2600);
}

// If already logged in, skip straight to the dashboard
if (localStorage.getItem('authToken')) {
    window.location.href = 'index.html';
}

document.querySelectorAll('.auth-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(`${tab.dataset.tab}Form`).classList.add('active');
    });
});

function setLoading(btn, loading, label) {
    btn.disabled = loading;
    btn.innerHTML = loading ? '<span class="spinner"></span>' : `<span>${label}</span>`;
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('loginError');
    const submitBtn = document.getElementById('loginSubmit');
    errorEl.textContent = '';

    setLoading(submitBtn, true);
    try {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (!res.ok) {
            errorEl.textContent = data.message || 'Login failed.';
            return;
        }

        localStorage.setItem('authToken', data.token);
        localStorage.setItem('authUser', JSON.stringify(data.user));
        showToast(`Welcome back, ${data.user.name}!`, 'ri-emotion-happy-line');
        setTimeout(() => { window.location.href = 'index.html'; }, 400);
    } catch (err) {
        errorEl.textContent = 'Could not reach the server. Please try again.';
    } finally {
        setLoading(submitBtn, false, 'Log In');
    }
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const errorEl = document.getElementById('registerError');
    const submitBtn = document.getElementById('registerSubmit');
    errorEl.textContent = '';

    setLoading(submitBtn, true);
    try {
        const res = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();

        if (!res.ok) {
            errorEl.textContent = data.message || 'Registration failed.';
            return;
        }

        localStorage.setItem('authToken', data.token);
        localStorage.setItem('authUser', JSON.stringify(data.user));
        showToast(`Welcome, ${data.user.name}! Account created.`, 'ri-user-add-line');
        setTimeout(() => { window.location.href = 'index.html'; }, 400);
    } catch (err) {
        errorEl.textContent = 'Could not reach the server. Please try again.';
    } finally {
        setLoading(submitBtn, false, 'Create Account');
    }
});
