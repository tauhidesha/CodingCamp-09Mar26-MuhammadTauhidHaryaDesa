/**
 * Productivity Dashboard Application Logic
 */

// --- 1. Storage Manager ---
const StorageManager = {
    saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('Storage quota exceeded or error saving to localStorage:', e);
            alert('Storage full: Cannot save data. Please clear some space.');
            return false;
        }
    },

    loadFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Data corrupted in localStorage:', e);
            return null;
        }
    },

    removeFromStorage(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.error('Error removing from localStorage:', e);
        }
    }
};

// --- 1.5 Theme Manager ---
const ThemeManager = {
    storageKey: 'productivity-dashboard-theme',
    currentTheme: 'dark',
    elements: {
        toggleBtn: document.getElementById('theme-toggle'),
        toggleIcon: document.querySelector('#theme-toggle i')
    },

    init() {
        const savedTheme = StorageManager.loadFromStorage(this.storageKey);
        if (savedTheme === 'light' || savedTheme === 'dark') {
            this.currentTheme = savedTheme;
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
            this.currentTheme = 'light';
        }
        
        this.applyTheme(this.currentTheme);

        if (this.elements.toggleBtn) {
            this.elements.toggleBtn.addEventListener('click', () => this.toggleTheme());
        }
    },

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(this.currentTheme);
        StorageManager.saveToStorage(this.storageKey, this.currentTheme);
    },

    applyTheme(theme) {
        if (theme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
            if (this.elements.toggleIcon) {
                this.elements.toggleIcon.className = 'fa-solid fa-sun';
            }
        } else {
            document.documentElement.removeAttribute('data-theme');
            if (this.elements.toggleIcon) {
                this.elements.toggleIcon.className = 'fa-solid fa-moon';
            }
        }
    }
};

// --- 2. Greeting Manager ---
const GreetingManager = {
    elements: {
        timeDisplay: document.getElementById('current-time'),
        dateDisplay: document.getElementById('current-date'),
        greetingDisplay: document.getElementById('greeting')
    },

    updateGreeting() {
        const now = new Date();

        // Update Time (12-hour format)
        let hours = now.getHours();
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'

        if (this.elements.timeDisplay) {
            this.elements.timeDisplay.textContent = `${hours}:${minutes} ${ampm}`;
        }

        // Update Date
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        if (this.elements.dateDisplay) {
            this.elements.dateDisplay.textContent = now.toLocaleDateString(undefined, options);
        }

        // Update Contextual Greeting
        let greetingText = 'Hello';
        const currentHour = now.getHours();

        if (currentHour >= 5 && currentHour < 12) {
            greetingText = 'Good morning,';
        } else if (currentHour >= 12 && currentHour < 17) {
            greetingText = 'Good afternoon,';
        } else if (currentHour >= 17 && currentHour < 21) {
            greetingText = 'Good evening,';
        } else {
            greetingText = 'Good night,';
        }

        if (this.elements.greetingDisplay) {
            this.elements.greetingDisplay.innerHTML = `<span class="greeting-time">${greetingText}</span><br><span class="greeting-name">Tauhid</span>`;
        }
    },

    init() {
        this.updateGreeting();
        setInterval(() => this.updateGreeting(), 1000);
    }
};

// --- 3. Timer Manager ---
const TimerManager = {
    state: {
        timerInterval: null,
        timeRemaining: 1500, // 25 minutes * 60 seconds
        initialTime: 1500,
        isRunning: false
    },

    elements: {
        display: document.getElementById('timer-display'),
        startBtn: document.getElementById('start-btn'),
        stopBtn: document.getElementById('stop-btn'),
        resetBtn: document.getElementById('reset-btn'),
        durationSelect: document.getElementById('timer-duration')
    },

    formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    },

    updateTimerDisplay() {
        if (this.elements.display) {
            this.elements.display.textContent = this.formatTime(this.state.timeRemaining);
        }
    },

    startTimer() {
        if (this.state.isRunning || this.state.timeRemaining <= 0) return;

        this.state.isRunning = true;
        this.updateButtons();

        this.state.timerInterval = setInterval(() => {
            this.state.timeRemaining--;
            this.updateTimerDisplay();

            if (this.state.timeRemaining <= 0) {
                this.stopTimer();
                // Optional: Play sound or show notification here
            }
        }, 1000);
    },

    stopTimer() {
        if (!this.state.isRunning) return;

        clearInterval(this.state.timerInterval);
        this.state.timerInterval = null;
        this.state.isRunning = false;
        this.updateButtons();
    },

    resetTimer() {
        this.stopTimer();
        this.state.timeRemaining = this.state.initialTime;
        this.updateTimerDisplay();
        // Force the start button to be enabled when resetted, even if it reached 0 before
        this.updateButtons();
    },

    updateDuration() {
        if (!this.elements.durationSelect) return;
        
        const minutes = parseInt(this.elements.durationSelect.value, 10);
        this.state.initialTime = minutes * 60;
        
        // If timer is not running, update current time remaining too
        if (!this.state.isRunning) {
            this.state.timeRemaining = this.state.initialTime;
            this.updateTimerDisplay();
            this.updateButtons();
        }
    },

    updateButtons() {
        if (!this.elements.startBtn || !this.elements.stopBtn) return;

        if (this.state.isRunning) {
            this.elements.startBtn.disabled = true;
            this.elements.stopBtn.disabled = false;
        } else {
            // Only enable start if there is time remaining
            this.elements.startBtn.disabled = this.state.timeRemaining <= 0;
            this.elements.stopBtn.disabled = true;
        }
    },

    init() {
        this.updateTimerDisplay();
        this.updateButtons();

        if (this.elements.startBtn) {
            this.elements.startBtn.addEventListener('click', () => this.startTimer());
        }
        if (this.elements.stopBtn) {
            this.elements.stopBtn.addEventListener('click', () => this.stopTimer());
        }
        if (this.elements.resetBtn) {
            this.elements.resetBtn.addEventListener('click', () => this.resetTimer());
        }
        if (this.elements.durationSelect) {
            this.elements.durationSelect.addEventListener('change', () => this.updateDuration());
            // Fire once to initialize the time from the default selected option
            this.updateDuration();
        }
    }
};

// --- 4. Task Manager ---
const TaskManager = {
    storageKey: 'productivity-dashboard-tasks',
    tasks: [],

    elements: {
        input: document.getElementById('task-input'),
        addBtn: document.getElementById('add-task-btn'),
        list: document.getElementById('task-list')
    },

    loadTasks() {
        const saved = StorageManager.loadFromStorage(this.storageKey);
        this.tasks = Array.isArray(saved) ? saved : [];
    },

    saveTasks() {
        StorageManager.saveToStorage(this.storageKey, this.tasks);
    },

    addTask(text) {
        text = text.trim();
        if (!text) {
            this.showInputError(this.elements.input);
            return;
        }

        // Prevent duplicate tasks (case-insensitive)
        const isDuplicate = this.tasks.some(task => 
            task.text.toLowerCase() === text.toLowerCase()
        );

        if (isDuplicate) {
            alert('This task already exists!');
            this.showInputError(this.elements.input);
            return;
        }
        
        const newTask = {
            id: 'task-' + Date.now(),
            text: text,
            completed: false
        };

        this.tasks.push(newTask);
        this.saveTasks();
        this.renderTasks();

        if (this.elements.input) {
            this.elements.input.value = '';
            this.elements.input.focus();
        }
    },

    toggleTaskComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
        }
    },

    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasks();
        this.renderTasks();
    },

    showInputError(inputElement) {
        if (!inputElement) return;
        inputElement.classList.add('invalid-input');
        setTimeout(() => {
            inputElement.classList.remove('invalid-input');
        }, 400);
    },

    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        // Checkbox
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => this.toggleTaskComplete(task.id));

        // Text
        const textSpan = document.createElement('span');
        textSpan.className = 'task-text';
        textSpan.textContent = task.text;
        textSpan.addEventListener('dblclick', () => {
            // Edit functionality (simple implementation)
            const newText = prompt('Edit task:', task.text);
            if (newText !== null && newText.trim() !== '') {
                task.text = newText.trim();
                this.saveTasks();
                this.renderTasks();
            }
        });

        // Actions container
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'task-actions';

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn icon-btn danger';
        deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
        deleteBtn.addEventListener('click', () => this.deleteTask(task.id));

        actionsDiv.appendChild(deleteBtn);

        li.appendChild(checkbox);
        li.appendChild(textSpan);
        li.appendChild(actionsDiv);

        return li;
    },

    renderTasks() {
        if (!this.elements.list) return;
        
        this.elements.list.innerHTML = '';
        
        // Sort tasks: uncompleted first, then alphabetical
        const sortedTasks = [...this.tasks].sort((a, b) => {
            if (a.completed === b.completed) {
                return a.text.toLowerCase().localeCompare(b.text.toLowerCase());
            }
            return a.completed ? 1 : -1;
        });

        sortedTasks.forEach(task => {
            this.elements.list.appendChild(this.createTaskElement(task));
        });
    },

    init() {
        this.loadTasks();
        this.renderTasks();

        if (this.elements.addBtn) {
            this.elements.addBtn.addEventListener('click', () => {
                this.addTask(this.elements.input.value);
            });
        }

        if (this.elements.input) {
            this.elements.input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addTask(this.elements.input.value);
                }
            });
        }
    }
};

// --- 5. Quick Links Manager ---
const LinkManager = {
    storageKey: 'productivity-dashboard-links',
    links: [],

    elements: {
        nameInput: document.getElementById('link-name-input'),
        urlInput: document.getElementById('link-url-input'),
        addBtn: document.getElementById('add-link-btn'),
        list: document.getElementById('links-list')
    },

    loadLinks() {
        const saved = StorageManager.loadFromStorage(this.storageKey);
        this.links = Array.isArray(saved) ? saved : [];
    },

    saveLinks() {
        StorageManager.saveToStorage(this.storageKey, this.links);
    },

    addLink(name, url) {
        name = name.trim();
        url = url.trim();

        let isValid = true;

        if (!name) {
            this.showInputError(this.elements.nameInput);
            isValid = false;
        }

        if (!url) {
            this.showInputError(this.elements.urlInput);
            isValid = false;
        }

        if (!isValid) return;

        // Ensure URL has a protocol
        if (!/^https?:\/\//i.test(url)) {
            url = 'https://' + url;
        }

        const newLink = {
            id: 'link-' + Date.now(),
            name: name,
            url: url
        };

        this.links.push(newLink);
        this.saveLinks();
        this.renderLinks();

        if (this.elements.nameInput && this.elements.urlInput) {
            this.elements.nameInput.value = '';
            this.elements.urlInput.value = '';
            this.elements.nameInput.focus();
        }
    },

    deleteLink(id, e) {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        this.links = this.links.filter(l => l.id !== id);
        this.saveLinks();
        this.renderLinks();
    },

    showInputError(inputElement) {
        if (!inputElement) return;
        inputElement.classList.add('invalid-input');
        setTimeout(() => {
            inputElement.classList.remove('invalid-input');
        }, 400);
    },

    getDomainInitials(name) {
        return name.substring(0, 2).toUpperCase();
    },

    createLinkElement(link) {
        const a = document.createElement('a');
        a.href = link.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'link-item';
        a.dataset.id = link.id;

        // Icon container
        const iconDiv = document.createElement('div');
        iconDiv.className = 'link-icon';

        // Try to get a favicon, fallback to initials if it fails
        const img = document.createElement('img');
        try {
            const urlObj = new URL(link.url);
            img.src = `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=32`;
            img.style.width = '16px';
            img.style.height = '16px';
            img.style.borderRadius = '50%';
            img.onerror = () => {
                iconDiv.innerHTML = this.getDomainInitials(link.name);
            };
            iconDiv.appendChild(img);
        } catch (e) {
            iconDiv.textContent = this.getDomainInitials(link.name);
        }

        // Link Name
        const nameSpan = document.createElement('span');
        nameSpan.className = 'link-name';
        nameSpan.textContent = link.name;

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-link-btn';
        deleteBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
        deleteBtn.addEventListener('click', (e) => this.deleteLink(link.id, e));

        a.appendChild(iconDiv);
        a.appendChild(nameSpan);
        a.appendChild(deleteBtn);

        return a;
    },

    renderLinks() {
        if (!this.elements.list) return;

        this.elements.list.innerHTML = '';
        this.links.forEach(link => {
            this.elements.list.appendChild(this.createLinkElement(link));
        });
    },

    init() {
        this.loadLinks();
        this.renderLinks();

        if (this.elements.addBtn) {
            this.elements.addBtn.addEventListener('click', () => {
                this.addLink(this.elements.nameInput.value, this.elements.urlInput.value);
            });
        }

        // Allow Enter key to submit form from either input
        const enterSubmit = (e) => {
            if (e.key === 'Enter') {
                this.addLink(this.elements.nameInput.value, this.elements.urlInput.value);
            }
        };

        if (this.elements.nameInput) {
            this.elements.nameInput.addEventListener('keypress', enterSubmit);
        }
        if (this.elements.urlInput) {
            this.elements.urlInput.addEventListener('keypress', enterSubmit);
        }
    }
};

// --- 6. Application Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // Make sure localStorage is available
    if (typeof Storage === 'undefined') {
        alert("Warning: LocalStorage is not supported or is disabled in your browser. Data will not be saved.");
    }

    ThemeManager.init();
    GreetingManager.init();
    TimerManager.init();
    TaskManager.init();
    LinkManager.init();
});
