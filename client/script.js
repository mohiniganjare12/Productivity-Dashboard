/* =========================================================
   Productivity Dashboard — main application script (API-backed)
   Modules: navigation, toasts, tasks, planner, goals,
            motivation, pomodoro, weather/clock, theme, analytics
   ========================================================= */

function showToast(message, icon = 'ri-checkbox-circle-line') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="${icon}"></i><span>${escapeHTML(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 2600);
}

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
}

function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/* ===================== NAVIGATION ===================== */
function openFeatures() {
    const allElems = document.querySelectorAll('.elem');
    const fullElemPages = document.querySelectorAll('.fullElem');
    const backButtons = document.querySelectorAll('.fullElem .back');

    function openPage(id) {
        fullElemPages[id].classList.add('active');
        fullElemPages[id].style.display = 'block';
        document.body.style.overflow = 'hidden';
        if (id === '5') renderAnalytics();
    }

    function closePage(id) {
        fullElemPages[id].classList.remove('active');
        fullElemPages[id].style.display = 'none';
        document.body.style.overflow = '';
    }

    allElems.forEach((elem) => {
        elem.addEventListener('click', () => openPage(elem.id));
        elem.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openPage(elem.id);
            }
        });
    });

    backButtons.forEach((back) => {
        back.addEventListener('click', () => closePage(back.id));
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            fullElemPages.forEach((p) => p.classList.contains('active') && closePage(p.querySelector('.back').id));
        }
    });
}

/* ===================== TASK LIST ===================== */
const TaskModule = (() => {
    let tasks = [];
    let currentFilter = 'all';
    let currentSort = 'created';
    let editingId = null;

    function updateBadgeAndStats() {
        const badge = document.getElementById('todoBadge');
        const activeCount = tasks.filter(t => !t.completed).length;
        if (badge) badge.textContent = activeCount;
        const doneCount = tasks.filter(t => t.completed).length;
        const statEl = document.getElementById('statTasksDone');
        if (statEl) statEl.textContent = doneCount;
    }

    function priorityRank(p) {
        return { high: 0, medium: 1, low: 2 }[p] ?? 1;
    }

    function getFilteredSorted() {
        let list = tasks.slice();

        if (currentFilter === 'active') list = list.filter(t => !t.completed);
        else if (currentFilter === 'completed') list = list.filter(t => t.completed);
        else if (currentFilter === 'important') list = list.filter(t => t.imp);

        if (currentSort === 'priority') {
            list.sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority));
        } else if (currentSort === 'due') {
            list.sort((a, b) => (a.due || '9999-99-99').localeCompare(b.due || '9999-99-99'));
        } else {
            list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
        return list;
    }

    function render() {
        const allTaskEl = document.getElementById('allTask');
        if (!allTaskEl) return;

        const list = getFilteredSorted();

        allTaskEl.innerHTML = list.map((t) => `
            <div class="task ${t.completed ? 'completed' : ''}" draggable="true" data-id="${t._id}">
                <div class="task-main">
                    <div class="task-title">${escapeHTML(t.task)}</div>
                    ${t.details ? `<div class="task-details">${escapeHTML(t.details)}</div>` : ''}
                    <div class="task-meta">
                        <span class="tag priority-${t.priority}">${t.priority}</span>
                        ${t.imp ? '<span class="tag imp">Important</span>' : ''}
                        ${t.due ? `<span class="tag due"><i class="ri-calendar-line"></i> ${escapeHTML(t.due)}</span>` : ''}
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn-complete" data-action="complete" title="${t.completed ? 'Mark active' : 'Mark done'}"><i class="ri-${t.completed ? 'arrow-go-back-line' : 'check-line'}"></i></button>
                    <button class="btn-edit" data-action="edit" title="Edit"><i class="ri-pencil-line"></i></button>
                    <button class="btn-delete" data-action="delete" title="Delete"><i class="ri-delete-bin-line"></i></button>
                </div>
            </div>
        `).join('');

        attachTaskHandlers();
        updateBadgeAndStats();
    }

    function attachTaskHandlers() {
        document.querySelectorAll('.task').forEach((taskEl) => {
            const id = taskEl.dataset.id;

            taskEl.querySelector('[data-action="complete"]').addEventListener('click', async () => {
                const t = tasks.find(x => x._id === id);
                try {
                    const { task: updated } = await Api.updateTask(id, { completed: !t.completed });
                    t.completed = updated.completed;
                    render();
                    showToast(t.completed ? 'Task completed!' : 'Task marked active', 'ri-checkbox-circle-line');
                } catch (err) {
                    showToast(err.message, 'ri-error-warning-line');
                }
            });

            taskEl.querySelector('[data-action="delete"]').addEventListener('click', async () => {
                try {
                    await Api.deleteTask(id);
                    tasks = tasks.filter(x => x._id !== id);
                    render();
                    showToast('Task deleted', 'ri-delete-bin-line');
                } catch (err) {
                    showToast(err.message, 'ri-error-warning-line');
                }
            });

            taskEl.querySelector('[data-action="edit"]').addEventListener('click', () => {
                const t = tasks.find(x => x._id === id);
                editingId = id;
                document.getElementById('task-input').value = t.task;
                document.getElementById('task-details').value = t.details;
                document.getElementById('task-priority').value = t.priority;
                document.getElementById('task-due').value = t.due;
                document.getElementById('check').checked = t.imp;
                document.getElementById('taskSubmitBtn').innerHTML = '<i class="ri-save-line"></i> Save Changes';
                document.getElementById('task-input').focus();
            });

            taskEl.addEventListener('dragstart', () => taskEl.classList.add('dragging'));
            taskEl.addEventListener('dragend', () => {
                taskEl.classList.remove('dragging');
                reorderFromDOM();
            });
        });

        const container = document.getElementById('allTask');
        container.addEventListener('dragover', (e) => {
            e.preventDefault();
            const dragging = container.querySelector('.dragging');
            if (!dragging) return;
            const siblings = [...container.querySelectorAll('.task:not(.dragging)')];
            const next = siblings.find(sib => e.clientY <= sib.getBoundingClientRect().top + sib.offsetHeight / 2);
            if (next) container.insertBefore(dragging, next);
            else container.appendChild(dragging);
        });
    }

    async function reorderFromDOM() {
        if (currentFilter !== 'all' || currentSort !== 'created') return;
        const ids = [...document.querySelectorAll('.task')].map(el => el.dataset.id);
        tasks.sort((a, b) => ids.indexOf(a._id) - ids.indexOf(b._id));
        try {
            await Api.reorderTasks(ids);
        } catch (err) {
            showToast('Could not save order', 'ri-error-warning-line');
        }
    }

    async function init() {
        try {
            const { tasks: fetched } = await Api.getTasks();
            tasks = fetched;
        } catch (err) {
            showToast('Could not load tasks', 'ri-error-warning-line');
            tasks = [];
        }
        render();

        document.getElementById('taskForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const taskInput = document.getElementById('task-input');
            const detailsInput = document.getElementById('task-details');
            const priorityInput = document.getElementById('task-priority');
            const dueInput = document.getElementById('task-due');
            const checkInput = document.getElementById('check');

            if (!taskInput.value.trim()) return;

            const payload = {
                task: taskInput.value.trim(),
                details: detailsInput.value.trim(),
                priority: priorityInput.value,
                due: dueInput.value,
                imp: checkInput.checked
            };

            try {
                if (editingId !== null) {
                    const { task: updated } = await Api.updateTask(editingId, payload);
                    const idx = tasks.findIndex(x => x._id === editingId);
                    tasks[idx] = updated;
                    editingId = null;
                    document.getElementById('taskSubmitBtn').innerHTML = '<i class="ri-add-line"></i> Add Task';
                    showToast('Task updated', 'ri-pencil-line');
                } else {
                    const { task: created } = await Api.createTask(payload);
                    tasks.unshift(created);
                    showToast('Task added', 'ri-add-circle-line');
                }
                render();
                e.target.reset();
                document.getElementById('task-priority').value = 'medium';
            } catch (err) {
                showToast(err.message, 'ri-error-warning-line');
            }
        });

        document.querySelectorAll('.filter-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                render();
            });
        });

        document.getElementById('sortSelect').addEventListener('change', (e) => {
            currentSort = e.target.value;
            render();
        });

        updateBadgeAndStats();
    }

    function getStats() {
        return {
            total: tasks.length,
            completed: tasks.filter(t => t.completed).length,
            active: tasks.filter(t => !t.completed).length,
            byPriority: {
                high: tasks.filter(t => t.priority === 'high').length,
                medium: tasks.filter(t => t.priority === 'medium').length,
                low: tasks.filter(t => t.priority === 'low').length
            }
        };
    }

    return { init, getStats };
})();

/* ===================== DAILY PLANNER ===================== */
async function dailyPlanner() {
    const dayPlanner = document.getElementById('dayPlanner');
    const hours = Array.from({ length: 18 }, (_, idx) => `${6 + idx}:00 - ${7 + idx}:00`);
    const date = todayKey();

    let slots = {};
    try {
        const res = await Api.getPlanner(date);
        slots = res.slots || {};
    } catch (err) {
        showToast('Could not load planner', 'ri-error-warning-line');
    }

    dayPlanner.innerHTML = hours.map((label, idx) => `
        <div class="day-planner-time">
            <p>${label}</p>
            <input data-idx="${idx}" type="text" placeholder="What's the plan?" value="${escapeHTML(slots[idx] || '')}">
        </div>
    `).join('');

    let debounceTimers = {};
    dayPlanner.querySelectorAll('input').forEach((input) => {
        input.addEventListener('input', () => {
            const idx = input.dataset.idx;
            clearTimeout(debounceTimers[idx]);
            debounceTimers[idx] = setTimeout(async () => {
                try {
                    await Api.savePlannerSlot(date, idx, input.value);
                } catch (err) {
                    showToast('Could not save plan', 'ri-error-warning-line');
                }
            }, 500);
        });
    });
}

/* ===================== MOTIVATION ===================== */
function motivationalQuote() {
    const quoteText = document.getElementById('quoteText');
    const quoteAuthor = document.getElementById('quoteAuthor');
    const newQuoteBtn = document.getElementById('newQuoteBtn');

    const fallbackQuotes = [
        { quote: 'Success is the sum of small efforts repeated day in and day out.', author: 'Robert Collier' },
        { quote: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
        { quote: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln' }
    ];

    async function fetchQuote() {
        quoteText.textContent = 'Loading…';
        quoteAuthor.textContent = '';
        try {
            const response = await fetch('https://dummyjson.com/quotes/random');
            if (!response.ok) throw new Error('Bad response');
            const data = await response.json();
            quoteText.textContent = data.quote;
            quoteAuthor.textContent = `— ${data.author}`;
        } catch (error) {
            const pick = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
            quoteText.textContent = pick.quote;
            quoteAuthor.textContent = `— ${pick.author}`;
        }
    }

    fetchQuote();
    newQuoteBtn.addEventListener('click', fetchQuote);
}

/* ===================== POMODORO ===================== */
async function pomodoroTimer() {
    const timerDisplay = document.getElementById('timerDisplay');
    const startBtn = document.querySelector('.start-timer');
    const pauseBtn = document.querySelector('.pause-timer');
    const resetBtn = document.querySelector('.reset-timer');
    const sessionLabel = document.getElementById('sessionLabel');
    const ringProgress = document.getElementById('ringProgress');
    const workInput = document.getElementById('workMinutes');
    const breakInput = document.getElementById('breakMinutes');

    let prefs = { workMinutes: 25, breakMinutes: 5 };
    try {
        const { preferences } = await Api.getPreferences();
        prefs.workMinutes = preferences.workMinutes;
        prefs.breakMinutes = preferences.breakMinutes;
        workInput.value = prefs.workMinutes;
        breakInput.value = prefs.breakMinutes;
    } catch (err) {
        // fall back to defaults silently
    }

    const CIRC = 2 * Math.PI * 100;
    ringProgress.style.strokeDasharray = `${CIRC}`;

    let isWorkSession = true;
    let workSeconds = Number(workInput.value) * 60;
    let breakSeconds = Number(breakInput.value) * 60;
    let totalSeconds = workSeconds;
    let fullDuration = workSeconds;
    let timerInterval = null;

    let focusSessionsToday = 0;
    try {
        const { sessions } = await Api.getFocusSessions();
        focusSessionsToday = sessions[todayKey()] || 0;
        const statEl = document.getElementById('statFocusSessions');
        if (statEl) statEl.textContent = focusSessionsToday;
    } catch (err) { /* ignore */ }

    function updateRing() {
        const fraction = totalSeconds / fullDuration;
        ringProgress.style.strokeDashoffset = `${CIRC * (1 - fraction)}`;
    }

    function updateTimer() {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        updateRing();
    }

    async function logFocusSession() {
        try {
            const result = await Api.logFocusSession(todayKey());
            focusSessionsToday = result.count;
            const statEl = document.getElementById('statFocusSessions');
            if (statEl) statEl.textContent = focusSessionsToday;
            updateStreak();
        } catch (err) {
            showToast('Could not log session', 'ri-error-warning-line');
        }
    }

    function startTimer() {
        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            if (totalSeconds > 0) {
                totalSeconds--;
                updateTimer();
            } else {
                clearInterval(timerInterval);
                if (isWorkSession) {
                    logFocusSession();
                    showToast('Work session complete — take a break!', 'ri-cup-line');
                    isWorkSession = false;
                    breakSeconds = Number(breakInput.value) * 60;
                    totalSeconds = breakSeconds;
                    fullDuration = breakSeconds;
                    sessionLabel.textContent = 'Take a Break';
                    sessionLabel.style.backgroundColor = 'var(--blue)';
                } else {
                    showToast('Break over — back to work!', 'ri-rocket-line');
                    isWorkSession = true;
                    workSeconds = Number(workInput.value) * 60;
                    totalSeconds = workSeconds;
                    fullDuration = workSeconds;
                    sessionLabel.textContent = 'Work Session';
                    sessionLabel.style.backgroundColor = 'var(--green)';
                }
                updateTimer();
            }
        }, 1000);
    }

    function pauseTimer() {
        clearInterval(timerInterval);
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isWorkSession = true;
        workSeconds = Number(workInput.value) * 60;
        totalSeconds = workSeconds;
        fullDuration = workSeconds;
        sessionLabel.textContent = 'Work Session';
        sessionLabel.style.backgroundColor = 'var(--green)';
        updateTimer();
    }

    [workInput, breakInput].forEach((input) => {
        input.addEventListener('change', async () => {
            if (!timerInterval) resetTimer();
            try {
                await Api.updatePreferences({
                    workMinutes: Number(workInput.value),
                    breakMinutes: Number(breakInput.value)
                });
            } catch (err) { /* non-critical */ }
        });
    });

    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);

    updateTimer();
}

/* ===================== STREAK ===================== */
async function updateStreak() {
    try {
        const { sessions: focusSessions } = await Api.getFocusSessions();
        const activityDates = new Set(Object.keys(focusSessions));

        let streak = 0;
        let cursor = new Date();
        while (true) {
            const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
            if (activityDates.has(key)) {
                streak++;
                cursor.setDate(cursor.getDate() - 1);
            } else {
                break;
            }
        }

        const streakEl = document.getElementById('statStreak');
        if (streakEl) streakEl.textContent = streak;
    } catch (err) { /* non-critical */ }
}

/* ===================== DAILY GOALS ===================== */
async function dailyGoals() {
    const date = todayKey();
    let goals = [];

    const allGoalsEl = document.getElementById('allGoals');
    const goalForm = document.getElementById('goalForm');
    const goalInput = document.getElementById('goal-input');
    const goalRingProgress = document.getElementById('goalRingProgress');
    const goalPercentText = document.getElementById('goalPercentText');
    const goalCountText = document.getElementById('goalCountText');

    const CIRC = 2 * Math.PI * 85;
    goalRingProgress.style.strokeDasharray = `${CIRC}`;

    try {
        const res = await Api.getGoals(date);
        goals = res.goals;
    } catch (err) {
        showToast('Could not load goals', 'ri-error-warning-line');
    }

    function updateProgress() {
        const done = goals.filter(g => g.done).length;
        const total = goals.length;
        const pct = total === 0 ? 0 : Math.round((done / total) * 100);
        goalRingProgress.style.strokeDashoffset = `${CIRC * (1 - pct / 100)}`;
        goalPercentText.textContent = `${pct}%`;
        goalCountText.textContent = `${done} / ${total} complete`;

        const statGoalsProgress = document.getElementById('statGoalsProgress');
        if (statGoalsProgress) statGoalsProgress.textContent = `${pct}%`;
    }

    function render() {
        allGoalsEl.innerHTML = goals.map((g) => `
            <div class="goal-item ${g.done ? 'done' : ''}" data-id="${g._id}">
                <div class="goal-item-left">
                    <input type="checkbox" ${g.done ? 'checked' : ''} data-action="toggle">
                    <span>${escapeHTML(g.text)}</span>
                </div>
                <button data-action="remove"><i class="ri-close-line"></i></button>
            </div>
        `).join('');

        allGoalsEl.querySelectorAll('.goal-item').forEach((el) => {
            const id = el.dataset.id;
            el.querySelector('[data-action="toggle"]').addEventListener('change', async () => {
                const g = goals.find(x => x._id === id);
                try {
                    const { goal: updated } = await Api.updateGoal(id, { done: !g.done });
                    g.done = updated.done;
                    updateProgress();
                    render();
                } catch (err) {
                    showToast(err.message, 'ri-error-warning-line');
                }
            });
            el.querySelector('[data-action="remove"]').addEventListener('click', async () => {
                try {
                    await Api.deleteGoal(id);
                    goals = goals.filter(x => x._id !== id);
                    updateProgress();
                    render();
                } catch (err) {
                    showToast(err.message, 'ri-error-warning-line');
                }
            });
        });

        updateProgress();
    }

    goalForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!goalInput.value.trim()) return;
        try {
            const { goal } = await Api.createGoal(date, goalInput.value.trim());
            goals.push(goal);
            render();
            goalForm.reset();
            showToast('Goal added', 'ri-flag-line');
        } catch (err) {
            showToast(err.message, 'ri-error-warning-line');
        }
    });

    render();
}

/* ===================== WEATHER + CLOCK ===================== */
function weatherFunctionality() {
    const dateDisplay = document.getElementById('dateDisplay');
    const timeDisplay = document.getElementById('timeDisplay');
    const locationDisplay = document.getElementById('locationDisplay');
    const tempDisplay = document.getElementById('tempDisplay');
    const conditionDisplay = document.getElementById('conditionDisplay');
    const precipDisplay = document.getElementById('precipDisplay');
    const humidityDisplay = document.getElementById('humidityDisplay');
    const windDisplay = document.getElementById('windDisplay');

    const weatherCodeMap = {
        0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
        45: 'Fog', 48: 'Freezing fog', 51: 'Light drizzle', 53: 'Drizzle',
        55: 'Dense drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
        71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 80: 'Light showers',
        81: 'Showers', 82: 'Violent showers', 95: 'Thunderstorm'
    };

    async function fetchWeather(lat, lon, placeName) {
        try {
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m,weather_code`;
            const response = await fetch(url);
            const data = await response.json();
            const current = data.current;

            tempDisplay.textContent = `${Math.round(current.temperature_2m)}°C`;
            conditionDisplay.textContent = weatherCodeMap[current.weather_code] || 'Unknown';
            precipDisplay.textContent = `Precipitation: ${current.precipitation_probability ?? 0}%`;
            humidityDisplay.textContent = `Humidity: ${current.relative_humidity_2m ?? '--'}%`;
            windDisplay.textContent = `Wind: ${Math.round(current.wind_speed_10m ?? 0)} km/h`;
            locationDisplay.textContent = placeName;
        } catch (error) {
            conditionDisplay.textContent = 'Weather unavailable';
            tempDisplay.textContent = '--°C';
        }
    }

    function useFallbackLocation() {
        fetchWeather(19.27, 76.5, 'Maharashtra, India');
    }

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude, 'Your location'),
            () => useFallbackLocation(),
            { timeout: 5000 }
        );
    } else {
        useFallbackLocation();
    }

    function timeDate() {
        const totalDaysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        const date = new Date();
        const dayOfWeek = totalDaysOfWeek[date.getDay()];
        let hours = date.getHours();
        const minutes = date.getMinutes();
        const seconds = date.getSeconds();
        const tarik = date.getDate();
        const month = monthNames[date.getMonth()];
        const year = date.getFullYear();

        dateDisplay.textContent = `${tarik} ${month}, ${year}`;

        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHour = hours % 12 === 0 ? 12 : hours % 12;
        timeDisplay.textContent = `${dayOfWeek}, ${String(displayHour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} ${ampm}`;
    }

    timeDate();
    setInterval(timeDate, 1000);
}

/* ===================== THEME ===================== */
async function changeTheme() {
    const themeBtn = document.getElementById('themeBtn');
    const rootElement = document.documentElement;

    const themes = [
        { pri: '#F8F4E1', sec: '#381c0a', tri1: '#FEBA17', tri2: '#74512D' },
        { pri: '#F8F4E1', sec: '#222831', tri1: '#948979', tri2: '#393E46' },
        { pri: '#F1EFEC', sec: '#030303', tri1: '#D4C9BE', tri2: '#123458' }
    ];

    function applyTheme(idx) {
        const t = themes[idx];
        rootElement.style.setProperty('--pri', t.pri);
        rootElement.style.setProperty('--sec', t.sec);
        rootElement.style.setProperty('--tri1', t.tri1);
        rootElement.style.setProperty('--tri2', t.tri2);
    }

    let idx = 0;
    try {
        const { preferences } = await Api.getPreferences();
        idx = preferences.themeIndex || 0;
    } catch (err) { /* default to 0 */ }

    applyTheme(idx);

    themeBtn.addEventListener('click', async () => {
        idx = (idx + 1) % themes.length;
        applyTheme(idx);
        try {
            await Api.updatePreferences({ themeIndex: idx });
        } catch (err) { /* non-critical */ }
    });
}

/* ===================== ANALYTICS ===================== */
let taskChartInstance, priorityChartInstance, focusChartInstance;

async function renderAnalytics() {
    if (typeof Chart === 'undefined') return;

    const stats = TaskModule.getStats();
    let focusSessions = {};
    try {
        const res = await Api.getFocusSessions();
        focusSessions = res.sessions;
    } catch (err) { /* ignore */ }

    const last7 = [];
    const cursor = new Date();
    for (let i = 6; i >= 0; i--) {
        const d = new Date(cursor);
        d.setDate(cursor.getDate() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        last7.push({ label: d.toLocaleDateString(undefined, { weekday: 'short' }), count: focusSessions[key] || 0 });
    }

    if (taskChartInstance) taskChartInstance.destroy();
    if (priorityChartInstance) priorityChartInstance.destroy();
    if (focusChartInstance) focusChartInstance.destroy();

    const taskCtx = document.getElementById('taskChart');
    taskChartInstance = new Chart(taskCtx, {
        type: 'doughnut',
        data: {
            labels: ['Completed', 'Active'],
            datasets: [{ data: [stats.completed, stats.active], backgroundColor: ['#098A59', '#74512D'] }]
        },
        options: { plugins: { legend: { labels: { color: '#F8F4E1' } } } }
    });

    const priorityCtx = document.getElementById('priorityChart');
    priorityChartInstance = new Chart(priorityCtx, {
        type: 'bar',
        data: {
            labels: ['High', 'Medium', 'Low'],
            datasets: [{
                label: 'Tasks',
                data: [stats.byPriority.high, stats.byPriority.medium, stats.byPriority.low],
                backgroundColor: ['#d33', '#c98a17', '#4a8f6d']
            }]
        },
        options: {
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#F8F4E1' } },
                y: { ticks: { color: '#F8F4E1', stepSize: 1 }, beginAtZero: true }
            }
        }
    });

    const focusCtx = document.getElementById('focusChart');
    focusChartInstance = new Chart(focusCtx, {
        type: 'line',
        data: {
            labels: last7.map(d => d.label),
            datasets: [{
                label: 'Focus sessions',
                data: last7.map(d => d.count),
                borderColor: '#FEBA17',
                backgroundColor: 'rgba(254,186,23,0.2)',
                tension: 0.35,
                fill: true
            }]
        },
        options: {
            plugins: { legend: { labels: { color: '#F8F4E1' } } },
            scales: {
                x: { ticks: { color: '#F8F4E1' } },
                y: { ticks: { color: '#F8F4E1', stepSize: 1 }, beginAtZero: true }
            }
        }
    });
}

/* ===================== USER BADGE / LOGOUT ===================== */
function initUserBar() {
    const nameLabel = document.getElementById('userNameLabel');
    if (nameLabel && currentUser) nameLabel.textContent = currentUser.name;

    document.getElementById('logoutBtn').addEventListener('click', () => {
        logout();
    });
}

/* ===================== INIT ===================== */
document.addEventListener('DOMContentLoaded', async () => {
    initUserBar();
    openFeatures();
    weatherFunctionality();
    motivationalQuote();

    await Promise.all([
        TaskModule.init(),
        dailyPlanner(),
        dailyGoals(),
        pomodoroTimer(),
        changeTheme()
    ]);

    updateStreak();

    document.getElementById('appLoading').style.display = 'none';
    document.getElementById('main').style.visibility = 'visible';
});
