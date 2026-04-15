// State management
let tasks = [];
let nextId = 1;
let currentEditId = null;

// Select DOM elements
const modal = document.getElementById('modal');
const taskTitleInput = document.getElementById('taskTitle');
const taskDescInput = document.getElementById('taskDesc');
const taskPriorityInput = document.getElementById('taskPriority');
const taskDateInput = document.getElementById('taskDate');
const taskCounter = document.getElementById('task-counter');

// --- TASK 2: CORE CRUD OPERATIONS ---

function createTaskCard(taskObj) {
    const li = document.createElement('li');
    li.setAttribute('data-id', taskObj.id);
    li.classList.add('task-card', `priority-${taskObj.priority}`);

    const title = document.createElement('h3');
    title.textContent = taskObj.title;
    // Task 3: Inline editing on double-click
    title.addEventListener('dblclick', () => makeTitleEditable(title, taskObj.id));

    const desc = document.createElement('p');
    desc.textContent = taskObj.description || "No description";

    const date = document.createElement('small');
    date.textContent = `Due: ${taskObj.dueDate || 'N/A'}`;

    const editBtn = document.createElement('button');
    editBtn.textContent = "Edit";
    editBtn.setAttribute('data-action', 'edit');
    editBtn.setAttribute('data-id', taskObj.id);

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute('data-action', 'delete');
    deleteBtn.setAttribute('data-id', taskObj.id);

    li.append(title, desc, date, editBtn, deleteBtn);
    return li;
}

function addTask(columnId, taskObj) {
    const list = document.querySelector(`#${columnId} ul`);
    list.appendChild(createTaskCard(taskObj));
    updateCounter();
}

function deleteTask(taskId) {
    const card = document.querySelector(`li[data-id="${taskId}"]`);
    // Task 2: Fade-out animation
    card.classList.add('fade-out');
    card.addEventListener('animationend', () => {
        card.remove();
        tasks = tasks.filter(t => t.id !== taskId);
        updateCounter();
    });
}

function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    currentEditId = taskId;
    taskTitleInput.value = task.title;
    taskDescInput.value = task.description;
    taskPriorityInput.value = task.priority;
    taskDateInput.value = task.dueDate;
    
    modal.classList.remove('is-hidden');
}

function updateTask(taskId, updatedData) {
    const index = tasks.findIndex(t => t.id === taskId);
    tasks[index] = { ...tasks[index], ...updatedData };
    
    // Refresh the card content
    const oldCard = document.querySelector(`li[data-id="${taskId}"]`);
    const parent = oldCard.parentElement;
    const newCard = createTaskCard(tasks[index]);
    parent.replaceChild(newCard, oldCard);
}

function updateCounter() {
    taskCounter.textContent = `${tasks.length} Tasks`;
}

// --- TASK 3: EVENT HANDLING ---

// Delegation: Handle Edit/Delete on the column lists
document.querySelectorAll('.column ul').forEach(list => {
    list.addEventListener('click', (e) => {
        const action = e.target.getAttribute('data-action');
        const id = parseInt(e.target.getAttribute('data-id'));
        if (action === 'delete') deleteTask(id);
        if (action === 'edit') editTask(id);
    });
});

// Modal toggle logic
document.querySelectorAll('.add-task-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        currentEditId = null; // New task mode
        modal.classList.remove('is-hidden');
    });
});

document.getElementById('cancelBtn').addEventListener('click', () => {
    modal.classList.add('is-hidden');
});

// Save button logic for Create/Update
document.getElementById('saveBtn').addEventListener('click', () => {
    const data = {
        title: taskTitleInput.value,
        description: taskDescInput.value,
        priority: taskPriorityInput.value,
        dueDate: taskDateInput.value
    };

    if (currentEditId) {
        updateTask(currentEditId, data);
    } else {
        const newTask = { id: nextId++, ...data };
        tasks.push(newTask);
        addTask('todo', newTask);
    }
    modal.classList.add('is-hidden');
});

// Priority filtering
document.getElementById('priority-filter').addEventListener('change', (e) => {
    const val = e.target.value;
    document.querySelectorAll('.task-card').forEach(card => {
        const matches = val === 'all' || card.classList.contains(`priority-${val}`);
        card.classList.toggle('is-hidden', !matches);
    });
});