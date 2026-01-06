document.addEventListener('DOMContentLoaded', () => {
    // --- State Management ---
    let tasks = JSON.parse(localStorage.getItem('todo-tasks')) || [];
    let currentFilter = 'all';

    // --- DOM Elements ---
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const itemsLeft = document.getElementById('items-left');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const currentDateEl = document.getElementById('current-date');
    const emptyState = document.getElementById('empty-state');
    
    // Modal Elements
    const modal = document.getElementById('reflection-modal');
    const openModalBtn = document.getElementById('view-reflection');
    const closeModalBtn = document.querySelector('.close-modal');

    // --- Initialization ---
    function init() {
        displayDate();
        renderTasks();
        setupEventListeners();
    }

    function displayDate() {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        currentDateEl.textContent = new Date().toLocaleDateString('en-US', options);
    }

    // --- Core Functionality ---

    function saveTasks() {
        localStorage.setItem('todo-tasks', JSON.stringify(tasks));
    }

    function addTask(text) {
        const newTask = {
            id: Date.now().toString(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        tasks.unshift(newTask); // Add to beginning
        saveTasks();
        renderTasks();
    }

    function toggleTask(id) {
        tasks = tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveTasks();
        renderTasks();
    }

    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }

    function clearCompleted() {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    }

    // --- UI Rendering ---

    function renderTasks() {
        // Filter tasks
        const filteredTasks = tasks.filter(task => {
            if (currentFilter === 'active') return !task.completed;
            if (currentFilter === 'completed') return task.completed;
            return true;
        });

        // Toggle empty state
        if (filteredTasks.length === 0) {
            emptyState.style.display = 'block';
            todoList.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            todoList.style.display = 'block';
        }

        // Clear and rebuild list
        todoList.innerHTML = '';
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `todo-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;
            
            li.innerHTML = `
                <div class="checkbox" onclick="event.stopPropagation()">
                    <i class="fas fa-check"></i>
                </div>
                <span class="text">${escapeHtml(task.text)}</span>
                <button class="delete-btn" title="Delete Task">
                    <i class="fas fa-trash-alt"></i>
                </button>
            `;

            // Click events
            li.addEventListener('click', () => toggleTask(task.id));
            
            const checkbox = li.querySelector('.checkbox');
            checkbox.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleTask(task.id);
            });

            const delBtn = li.querySelector('.delete-btn');
            delBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteTask(task.id);
            });

            todoList.appendChild(li);
        });

        // Update stats
        const activeCount = tasks.filter(t => !t.completed).length;
        itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
    }

    // --- Event Listeners ---

    function setupEventListeners() {
        // Form Submission
        todoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = todoInput.value.trim();
            if (text) {
                addTask(text);
                todoInput.value = '';
            }
        });

        // Filter Buttons
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                renderTasks();
            });
        });

        // Clear Completed
        clearCompletedBtn.addEventListener('click', clearCompleted);

        // Modal Logic
        openModalBtn.addEventListener('click', () => modal.style.display = 'block');
        closeModalBtn.addEventListener('click', () => modal.style.display = 'none');
        window.addEventListener('click', (e) => {
            if (e.target === modal) modal.style.display = 'none';
        });
    }

    // --- Helper functions ---
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Start the app
    init();
});
