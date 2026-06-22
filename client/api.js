/* Auth guard: redirect to login if not authenticated */
const authToken = localStorage.getItem('authToken');
const authUserRaw = localStorage.getItem('authUser');

if (!authToken || !authUserRaw) {
    window.location.href = 'login.html';
}

const currentUser = authUserRaw ? JSON.parse(authUserRaw) : null;

async function apiRequest(path, options = {}) {
    const res = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
            ...(options.headers || {})
        }
    });

    if (res.status === 401) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('authUser');
        window.location.href = 'login.html';
        throw new Error('Not authenticated');
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || 'Request failed');
    }
    return data;
}

const Api = {
    // Tasks
    getTasks: () => apiRequest('/tasks'),
    createTask: (task) => apiRequest('/tasks', { method: 'POST', body: JSON.stringify(task) }),
    updateTask: (id, fields) => apiRequest(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(fields) }),
    deleteTask: (id) => apiRequest(`/tasks/${id}`, { method: 'DELETE' }),
    reorderTasks: (orderedIds) => apiRequest('/tasks/reorder/all', { method: 'PUT', body: JSON.stringify({ orderedIds }) }),

    // Goals
    getGoals: (date) => apiRequest(`/goals?date=${date}`),
    createGoal: (date, text) => apiRequest('/goals', { method: 'POST', body: JSON.stringify({ date, text }) }),
    updateGoal: (id, fields) => apiRequest(`/goals/${id}`, { method: 'PUT', body: JSON.stringify(fields) }),
    deleteGoal: (id) => apiRequest(`/goals/${id}`, { method: 'DELETE' }),

    // Planner
    getPlanner: (date) => apiRequest(`/planner?date=${date}`),
    savePlannerSlot: (date, idx, value) => apiRequest('/planner', { method: 'PUT', body: JSON.stringify({ date, idx, value }) }),

    // Focus sessions
    getFocusSessions: () => apiRequest('/focus'),
    logFocusSession: (date) => apiRequest('/focus', { method: 'POST', body: JSON.stringify({ date }) }),

    // Preferences
    getPreferences: () => apiRequest('/preferences'),
    updatePreferences: (fields) => apiRequest('/preferences', { method: 'PUT', body: JSON.stringify(fields) })
};

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    window.location.href = 'login.html';
}
