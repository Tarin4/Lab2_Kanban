/* Data state and application constants */
let tasks = [];
let nextId = 1;
const modalState = { 
    targetColumn: 'todo',
    editingTaskId: null // Added to track which task is being updated
};

/* Select DOM elements for quick access */
const modalOverlay   = document.getElementById('modal-overlay');
const inputTitle     = document.getElementById('taskTitle');
const inputDesc      = document.getElementById('taskDesc');
const inputPriority  = document.getElementById('taskPriority');
const inputDue       = document.getElementById('taskDueDate');
const btnSave        = document.getElementById('save-btn');
const btnCancel      = document.getElementById('cancel-btn');
const taskCounterEl  = document.getElementById('task-counter');
const priorityFilter = document.getElementById('priority-filter');
const clearDoneBtn   = document.getElementById('clear-done-btn');

/* Core board logic */

function createTaskCard(taskObj) {
    // Generate card container and set identifiers for delegation
    const li = document.createElement('li');
    li.classList.add('task-card');
    li.setAttribute('data-id', taskObj.id);
    li.setAttribute('data-priority', taskObj.priority);

    const title = document.createElement('h3');
    title.textContent = taskObj.title;
    
    // Quick double-click listener for title editing
    title.addEventListener('dblclick', () => startInlineEdit(title, taskObj.id));

    // Create action buttons for the card
    const actions = document.createElement('div');
    actions.classList.add('card-actions');

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.classList.add('btn-action');
    editBtn.setAttribute('data-action', 'edit');
    editBtn.setAttribute('data-id', taskObj.id);

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Del';
    delBtn.classList.add('btn-action');
    delBtn.setAttribute('data-action', 'delete');
    delBtn.setAttribute('data-id', taskObj.id);

    actions.append(editBtn, delBtn);
    li.append(title, actions);
    return li;
}

function addTask(columnId, taskObj) {
    // Update local state and append card to the target list
    taskObj.columnId = columnId;
    tasks.push(taskObj);
    const list = document.getElementById(`${columnId}-list`);
    if (list) {
        list.appendChild(createTaskCard(taskObj));
        updateCounters();
    }
}

function deleteTask(taskId) {
    // Apply removal animation and sync state after completion
    const card = document.querySelector(`li[data-id="${taskId}"]`);
    if (card) {
        card.classList.add('fade-out');
        card.addEventListener('animationend', () => {
            card.remove();
            tasks = tasks.filter(t => t.id !== taskId);
            updateCounters();
        }, { once: true });
    }
}

/* Inline text editing functionality */

function startInlineEdit(el, id) {
    const input = document.createElement('input');
    input.value = el.textContent;
    input.classList.add('card-title-input');
    el.replaceWith(input);
    input.focus();

    // Revert input to header and save the new title
    const commitChange = () => {
        const val = input.value.trim() || el.textContent;
        el.textContent = val;
        
        if (input.parentNode) {
            input.replaceWith(el);
        }

        // Keep local data in sync with the UI
        const task = tasks.find(t => t.id === id);
        if (task) task.title = val;
    };

    // Save on blur or Enter; revert on Escape
    input.onblur = commitChange;
    input.onkeydown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault(); 
            commitChange();
        }
        if (e.key === 'Escape') {
            input.replaceWith(el);
        }
    };
}

/* Helper functions for UI updates */

function updateCounters() {
    // Sync total task count and column badge numbers
    taskCounterEl.textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
    ['todo', 'inprogress', 'done'].forEach(id => {
        const badge = document.getElementById(`count-${id}`);
        if (badge) badge.textContent = tasks.filter(t => t.columnId === id).length;
    });
}

/* Event handling and app startup */

function init() {
    // Modal trigger setup for new tasks
    document.querySelectorAll('.btn-add').forEach(btn => {
        btn.onclick = () => {
            modalState.targetColumn = btn.getAttribute('data-column');
            modalState.editingTaskId = null; // Clear edit mode for new tasks
            
            // Reset modal appearance and fields
            document.getElementById('modal-title').textContent = "New Task";
            inputTitle.value = '';
            inputDesc.value = '';
            inputPriority.value = 'medium';
            inputDue.value = '';

            modalOverlay.classList.remove('is-hidden');
            inputTitle.focus();
        };
    });

    // Modal save and cancel logic
    btnCancel.onclick = () => modalOverlay.classList.add('is-hidden');

    btnSave.onclick = () => {
        const titleVal = inputTitle.value.trim();
        if (!titleVal) return alert("Please enter a task title");

        if (modalState.editingTaskId) {
            // Update existing task in memory
            const task = tasks.find(t => t.id === modalState.editingTaskId);
            if (task) {
                task.title = titleVal;
                task.description = inputDesc.value;
                task.priority = inputPriority.value;
                task.due = inputDue.value;

                // Refresh the card in the UI
                const oldCard = document.querySelector(`li[data-id="${task.id}"]`);
                if (oldCard) {
                    oldCard.replaceWith(createTaskCard(task));
                }
            }
        } else {
            // Standard add for new tasks
            addTask(modalState.targetColumn, {
                id: nextId++,
                title: titleVal,
                description: inputDesc.value,
                priority: inputPriority.value,
                due: inputDue.value
            });
        }
        
        modalOverlay.classList.add('is-hidden');
    };

    // Filter tasks based on priority selection
    priorityFilter.onchange = () => {
        const selected = priorityFilter.value.toLowerCase();
        document.querySelectorAll('.task-card').forEach(card => {
            const cardPriority = card.getAttribute('data-priority');
            const shouldHide = selected !== 'all' && cardPriority !== selected;
            card.classList.toggle('is-hidden', shouldHide);
        });
    };

    // Batch removal for the "Done" column
    clearDoneBtn.onclick = () => {
        const doneCards = document.querySelectorAll('#done-list li');
        doneCards.forEach((card, index) => {
            setTimeout(() => {
                const id = parseInt(card.getAttribute('data-id'));
                deleteTask(id);
            }, index * 100); 
        });
    };

    // Event Delegation: Use a single listener to handle all card actions
    document.querySelectorAll('.task-list').forEach(list => {
        list.addEventListener('click', (e) => {
            const action = e.target.getAttribute('data-action');
            const id = parseInt(e.target.getAttribute('data-id'));
            if (!action) return;

            if (action === 'delete') {
                deleteTask(id);
            } else if (action === 'edit') {
                const task = tasks.find(t => t.id === id);
                if (task) {
                    // Switch modal to Edit Mode
                    modalState.editingTaskId = id;
                    document.getElementById('modal-title').textContent = "Edit Task";
                    
                    // Fill modal with existing data
                    inputTitle.value = task.title;
                    inputDesc.value = task.description || "";
                    inputPriority.value = task.priority;
                    inputDue.value = task.due || "";

                    modalOverlay.classList.remove('is-hidden');
                    inputTitle.focus();
                }
            }
        });
    });
}

/* Initialize application */
init();