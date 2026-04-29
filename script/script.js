// ===== To-Do List Application =====
// Features: Create lists, add/delete tasks, mark complete, localStorage persistence

// ===== Global Variables =====
let currentTasks = []; // Temporary tasks while creating a new list
let activeList = null; // Currently loaded list
let lists = []; // All saved lists from localStorage

// ===== DOM Elements =====
const createListSection = document.getElementById('createListSection');
const activeListSection = document.getElementById('activeListSection');
const newListBtn = document.getElementById('newListBtn');
const loadListBtn = document.getElementById('loadListBtn');
const backToCreateBtn = document.getElementById('backToCreateBtn');
const createListForm = document.getElementById('createListForm');
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksListUl = document.getElementById('tasksList');
const emptyTasksMsg = document.getElementById('emptyTasksMsg');
const listNameInput = document.getElementById('listName');
const startDateInput = document.getElementById('startDate');
const endDateInput = document.getElementById('endDate');
const indefiniteCheckbox = document.getElementById('indefiniteCheckbox');
const activeListName = document.getElementById('activeListName');
const activeListDates = document.getElementById('activeListDates');
const activeTasksList = document.getElementById('activeTasksList');
const loadModal = document.getElementById('loadModal');
const savedListsContainer = document.getElementById('savedListsContainer');
const modalClose = document.querySelector('.modal-close');

// ===== Initialize App =====
function init() {
    loadListsFromStorage();
    setupEventListeners();
    setDefaultDates();
}

// ===== Set default dates (today for start, empty for end) =====
function setDefaultDates() {
    const today = new Date().toISOString().split('T')[0];
    startDateInput.value = today;
}

// ===== Load lists from localStorage =====
function loadListsFromStorage() {
    const stored = localStorage.getItem('todoLists');
    if (stored) {
        lists = JSON.parse(stored);
    } else {
        lists = [];
    }
}

// ===== Save lists to localStorage =====
function saveListsToStorage() {
    localStorage.setItem('todoLists', JSON.stringify(lists));
}

// ===== Setup Event Listeners =====
function setupEventListeners() {
    newListBtn.addEventListener('click', showCreateListSection);
    loadListBtn.addEventListener('click', openLoadModal);
    backToCreateBtn.addEventListener('click', showCreateListSection);
    addTaskBtn.addEventListener('click', addTaskToList);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTaskToList();
    });
    createListForm.addEventListener('submit', createNewList);
    indefiniteCheckbox.addEventListener('change', toggleEndDate);
    modalClose.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === loadModal) closeModal();
    });
}

// ===== Toggle End Date Input =====
function toggleEndDate() {
    if (indefiniteCheckbox.checked) {
        endDateInput.disabled = true;
        endDateInput.value = '';
    } else {
        endDateInput.disabled = false;
    }
}

// ===== Show Create List Section =====
function showCreateListSection() {
    createListSection.style.display = 'block';
    activeListSection.style.display = 'none';
    resetCreateListForm();
}

// ===== Reset Create List Form =====
function resetCreateListForm() {
    listNameInput.value = '';
    startDateInput.value = new Date().toISOString().split('T')[0];
    endDateInput.value = '';
    indefiniteCheckbox.checked = false;
    endDateInput.disabled = false;
    currentTasks = [];
    renderPreviewTasks();
    taskInput.value = '';
}

// ===== Add Task to Current List (during creation) =====
function addTaskToList() {
    const taskText = taskInput.value.trim();
    if (taskText === '') {
        alert('Please enter a task');
        return;
    }
    
    currentTasks.push({
        id: Date.now() + Math.random(),
        text: taskText,
        completed: false
    });
    
    taskInput.value = '';
    renderPreviewTasks();
}

// ===== Remove Task from Preview =====
function removePreviewTask(taskId) {
    currentTasks = currentTasks.filter(task => task.id !== taskId);
    renderPreviewTasks();
}

// ===== Render Preview Tasks =====
function renderPreviewTasks() {
    tasksListUl.innerHTML = '';
    
    if (currentTasks.length === 0) {
        emptyTasksMsg.style.display = 'block';
        return;
    }
    
    emptyTasksMsg.style.display = 'none';
    
    currentTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'preview-task-item';
        li.innerHTML = `
            <span>${escapeHtml(task.text)}</span>
            <button class="remove-task-btn" data-id="${task.id}">✖ Remove</button>
        `;
        tasksListUl.appendChild(li);
    });
    
    // Add remove event listeners
    document.querySelectorAll('.remove-task-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseFloat(btn.getAttribute('data-id'));
            removePreviewTask(id);
        });
    });
}

// ===== Create New List =====
function createNewList(e) {
    e.preventDefault();
    
    const listName = listNameInput.value.trim();
    if (listName === '') {
        alert('Please enter a list name');
        return;
    }
    
    if (currentTasks.length === 0) {
        alert('Please add at least one task to your list');
        return;
    }
    
    const startDate = startDateInput.value;
    let endDate = endDateInput.value;
    const isIndefinite = indefiniteCheckbox.checked;
    
    if (isIndefinite) {
        endDate = 'Indefinite';
    } else if (!endDate) {
        endDate = 'Not specified';
    }
    
    const newList = {
        id: Date.now(),
        name: listName,
        startDate: startDate,
        endDate: endDate,
        isIndefinite: isIndefinite,
        tasks: [...currentTasks],
        createdAt: new Date().toISOString()
    };
    
    lists.push(newList);
    saveListsToStorage();
    
    alert(`List "${listName}" created successfully!`);
    resetCreateListForm();
    
    // Optionally load the newly created list
    loadList(newList.id);
}

// ===== Open Load Modal =====
function openLoadModal() {
    renderSavedLists();
    loadModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// ===== Close Modal =====
function closeModal() {
    loadModal.classList.remove('active');
    document.body.style.overflow = '';
}

// ===== Render Saved Lists in Modal =====
function renderSavedLists() {
    if (lists.length === 0) {
        savedListsContainer.innerHTML = '<p class="empty-tasks">No saved lists found. Create your first list!</p>';
        return;
    }
    
    savedListsContainer.innerHTML = '';
    
    lists.forEach(list => {
        const div = document.createElement('div');
        div.className = 'saved-list-item';
        div.innerHTML = `
            <div class="saved-list-name"> ${escapeHtml(list.name)}</div>
            <div class="saved-list-info">
                Created: ${formatDate(list.createdAt)} | 
                Tasks: ${list.tasks.length} | 
                Completed: ${list.tasks.filter(t => t.completed).length}
            </div>
        `;
        div.addEventListener('click', () => {
            loadList(list.id);
            closeModal();
        });
        savedListsContainer.appendChild(div);
    });
}

// ===== Load a Specific List =====
function loadList(listId) {
    const list = lists.find(l => l.id === listId);
    if (!list) return;
    
    activeList = list;
    displayActiveList();
    showActiveListSection();
}

// ===== Display Active List =====
function displayActiveList() {
    activeListName.textContent = activeList.name;
    
    let datesHtml = ` Start: ${formatDate(activeList.startDate)} | `;
    if (activeList.isIndefinite) {
        datesHtml += ` End: Indefinite`;
    } else {
        datesHtml += ` End: ${activeList.endDate === 'Not specified' ? 'Not specified' : formatDate(activeList.endDate)}`;
    }
    activeListDates.innerHTML = datesHtml;
    
    renderActiveTasks();
}

// ===== Render Active Tasks =====
function renderActiveTasks() {
    activeTasksList.innerHTML = '';
    
    if (activeList.tasks.length === 0) {
        activeTasksList.innerHTML = '<p class="empty-tasks">No tasks in this list.</p>';
        return;
    }
    
    activeList.tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" data-id="${task.id}" ${task.completed ? 'checked' : ''}>
            <span class="task-text ${task.completed ? 'completed' : ''}">${escapeHtml(task.text)}</span>
            <button class="delete-task-btn" data-id="${task.id}">🗑 Delete</button>
        `;
        activeTasksList.appendChild(li);
    });
    
    // Add checkbox event listeners
    document.querySelectorAll('.task-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const taskId = parseFloat(checkbox.getAttribute('data-id'));
            toggleTaskComplete(taskId);
        });
    });
    
    // Add delete button event listeners
    document.querySelectorAll('.delete-task-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const taskId = parseFloat(btn.getAttribute('data-id'));
            deleteTaskFromActiveList(taskId);
        });
    });
}

// ===== Toggle Task Complete =====
function toggleTaskComplete(taskId) {
    const task = activeList.tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        
        // Update in the main lists array
        const listIndex = lists.findIndex(l => l.id === activeList.id);
        if (listIndex !== -1) {
            lists[listIndex] = activeList;
            saveListsToStorage();
        }
        
        renderActiveTasks();
    }
}

// ===== Delete Task from Active List =====
function deleteTaskFromActiveList(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        activeList.tasks = activeList.tasks.filter(t => t.id !== taskId);
        
        // Update in the main lists array
        const listIndex = lists.findIndex(l => l.id === activeList.id);
        if (listIndex !== -1) {
            lists[listIndex] = activeList;
            saveListsToStorage();
        }
        
        renderActiveTasks();
        
        // If no tasks left, offer to delete the list
        if (activeList.tasks.length === 0) {
            if (confirm('This list has no tasks left. Would you like to delete the entire list?')) {
                deleteActiveList();
            }
        }
    }
}

// ===== Delete Entire Active List =====
function deleteActiveList() {
    if (confirm(`Are you sure you want to delete the list "${activeList.name}"? This cannot be undone.`)) {
        lists = lists.filter(l => l.id !== activeList.id);
        saveListsToStorage();
        showCreateListSection();
        activeList = null;
        alert('List deleted successfully');
    }
}

// ===== Show Active List Section =====
function showActiveListSection() {
    createListSection.style.display = 'none';
    activeListSection.style.display = 'block';
}

// ===== Helper: Format Date =====
function formatDate(dateString) {
    if (!dateString || dateString === 'Not specified' || dateString === 'Indefinite') {
        return dateString;
    }
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
        return dateString;
    }
}

// ===== Helper: Escape HTML to prevent XSS =====
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== Initialize App =====
init();