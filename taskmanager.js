// State management
let tasks = [];
let nextId = 1;

// Task 2: Create a task card using DOM API
function createTaskCard(taskObj) {
    // Main card container
    const li = document.createElement('li');
    li.setAttribute('data-id', taskObj.id);
    li.classList.add('task-card');

    // Title element
    const title = document.createElement('h3');
    title.textContent = taskObj.title; // Safe text handling
    
    // Description element
    const desc = document.createElement('p');
    desc.textContent = taskObj.description || "No description";

    // Buttons for Edit/Delete
    const editBtn = document.createElement('button');
    editBtn.textContent = "Edit";
    editBtn.setAttribute('data-action', 'edit');
    editBtn.setAttribute('data-id', taskObj.id);

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute('data-action', 'delete');
    deleteBtn.setAttribute('data-id', taskObj.id);

    // Assembly
    li.appendChild(title);
    li.appendChild(desc);
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);

    return li;
}

// Function to add task to the list
function addTask(columnId, taskObj) {
    const list = document.querySelector(`#${columnId} ul`);
    const card = createTaskCard(taskObj);
    list.appendChild(card);
    updateCounter();
}

// Updates the badge in the header
function updateCounter() {
    const counter = document.getElementById('task-counter');
    counter.textContent = `${tasks.length} Tasks`;
}