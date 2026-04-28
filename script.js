// DOM Elements
const taskInput = document.getElementById('task-input');
const taskDatetime = document.getElementById('task-datetime');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const currentDateDisplay = document.getElementById('current-date');
const filterBtns = document.querySelectorAll('.filter-btn');

// Set Current Date in Header
const options = { weekday: 'long', month: 'short', day: 'numeric' };
currentDateDisplay.textContent = new Date().toLocaleDateString('en-US', options);

// Load Tasks from LocalStorage or Init Empty Array
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// Initialize the app by rendering saved tasks
renderTasks();

// Event Listeners
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

// Filter Functionality
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Manage active class
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        // Set filter state and re-render
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

/**
 * Add a New Task
 */
function addTask() {
    const text = taskInput.value.trim();
    const datetime = taskDatetime.value;

    if (text === '') {
        alert('Please enter a task description.');
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        datetime: datetime,
        completed: false
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    
    // Clear Inputs
    taskInput.value = '';
    taskDatetime.value = '';
}

/**
 * Save Tasks to LocalStorage
 */
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

/**
 * Render Tasks to the DOM based on filter
 */
function renderTasks() {
    taskList.innerHTML = '';
    
    let filteredTasks = tasks;
    if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }

    // Empty state handling
    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<p style="text-align:center; color:#868e96; padding: 30px 20px;">No tasks found.</p>';
        return;
    }

    // Render each task
    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        // Format datetime string safely
        let dateStr = '';
        if(task.datetime) {
            const dt = new Date(task.datetime);
            dateStr = dt.toLocaleString([], {month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'});
        }

        li.innerHTML = `
            <div class="task-content">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${task.id})">
                <div class="task-details">
                    <span class="task-text">${task.text}</span>
                    ${dateStr ? `<span class="task-time"><i class="fa-regular fa-clock"></i> ${dateStr}</span>` : ''}
                </div>
            </div>
            <div class="task-actions">
                <button class="action-btn edit-btn" onclick="editTask(${task.id})" title="Edit"><i class="fa-regular fa-pen-to-square"></i></button>
                <button class="action-btn delete-btn" onclick="deleteTask(${task.id})" title="Delete"><i class="fa-regular fa-trash-can"></i></button>
            </div>
        `;
        taskList.appendChild(li);
    });
}

/**
 * Toggle Task Completion Status
 * Attached to window to be accessible from inline onclick handler
 */
window.toggleTask = function(id) {
    tasks = tasks.map(task => {
        if (task.id === id) task.completed = !task.completed;
        return task;
    });
    saveTasks();
    renderTasks();
};

/**
 * Delete a Task
 */
window.deleteTask = function(id) {
    if(confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }
};

/**
 * Edit a Task
 */
window.editTask = function(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const newText = prompt('Edit your task:', task.text);
    if (newText !== null && newText.trim() !== '') {
        task.text = newText.trim();
        saveTasks();
        renderTasks();
    }
};
