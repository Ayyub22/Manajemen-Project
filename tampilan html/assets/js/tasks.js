// Tasks page functionality

// Auth and Header updates are handled by main.js
// But we still need to load initial data
document.addEventListener('DOMContentLoaded', async function () {
    await loadTasks();
    await loadProjectFilter();
    await loadProjectOptions();
});

// Load project filter
async function loadProjectFilter() {
    const projects = await getProjects();
    const projectFilter = document.getElementById('projectFilter');

    projects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.id;
        option.textContent = project.name;
        projectFilter.appendChild(option);
    });

    projectFilter.addEventListener('change', function () {
        loadTasks(this.value === 'all' ? null : parseInt(this.value));
    });
}

// Load tasks into kanban board
async function loadTasks(projectId = null) {
    let tasks = await getTasks();
    const projects = await getProjects();
    const allLabels = await getLabels();

    // Filter by project if specified
    if (projectId) {
        tasks = tasks.filter(t => t.projectId === projectId);
    }

    // Filter by user role
    const currentUser = checkAuth(); // Ensure we have latest user state
    if (currentUser.role === 'developer') {
        tasks = tasks.filter(t => t.assignedTo === currentUser.username);
    }

    // Separate tasks by status
    const todoTasks = tasks.filter(t => t.status === 'todo');
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress');
    const doneTasks = tasks.filter(t => t.status === 'done');

    // Update counts
    document.getElementById('todoCount').textContent = todoTasks.length;
    document.getElementById('inProgressCount').textContent = inProgressTasks.length;
    document.getElementById('doneCount').textContent = doneTasks.length;

    // Render tasks
    renderTasks('todoTasks', todoTasks, projects, allLabels);
    renderTasks('inProgressTasks', inProgressTasks, projects, allLabels);
    renderTasks('doneTasks', doneTasks, projects, allLabels);

    // Initialize drag and drop
    initializeDragAndDrop();
}

// Render tasks in a column
function renderTasks(containerId, tasks, projects, allLabels) {
    const container = document.getElementById(containerId);

    if (tasks.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: var(--spacing-xl); color: var(--gray-500);">
                <p style="font-size: 0.875rem;">${window.i18n.get('task_empty_state')}</p>
            </div>
        `;
        return;
    }

    container.innerHTML = tasks.map(task => {
        const project = projects.find(p => p.id === task.projectId);
        const deadline = new Date(task.deadline);
        const today = new Date();
        const daysUntilDeadline = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));

        let deadlineClass = '';
        if (task.status !== 'done') {
            if (daysUntilDeadline < 0) deadlineClass = 'overdue';
            else if (daysUntilDeadline <= 3) deadlineClass = 'upcoming';
        }

        // Get task labels
        const taskLabels = task.labelIds ? task.labelIds.map(labelId =>
            allLabels.find(l => l.id === labelId)
        ).filter(Boolean) : [];

        // Calculate checklist progress
        let checklistProgress = '';
        if (task.checklist && task.checklist.length > 0) {
            const completed = task.checklist.filter(item => item.completed).length;
            const total = task.checklist.length;
            const percentage = Math.round((completed / total) * 100);
            checklistProgress = `
                <div class="task-checklist-progress">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 11l3 3L22 4"/>
                        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                    </svg>
                    <span>${completed}/${total}</span>
                    <div class="checklist-progress-bar">
                        <div class="checklist-progress-fill" style="width: ${percentage}%"></div>
                    </div>
                </div>
            `;
        }

        return `
            <div class="task-card" draggable="true" data-task-id="${task.id}" onclick="openTaskDetail(${task.id})">
                ${task.cover ? `<div class="task-card-cover" style="background: ${task.cover.value};"></div>` : ''}
                <div class="task-card-content">
                    ${taskLabels.length > 0 ? `
                        <div class="task-labels">
                            ${taskLabels.map(label => `
                                <span class="task-label" style="background: ${label.color};" title="${label.name}"></span>
                            `).join('')}
                        </div>
                    ` : ''}
                    <div class="task-card-header">
                        <h4 class="task-title">${task.title}</h4>
                        <div class="task-priority-dot ${task.priority}"></div>
                    </div>
                    <p class="task-description">${task.description}</p>
                    ${checklistProgress}
                    <div class="task-meta">
                        <div class="task-deadline ${deadlineClass}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                                <line x1="16" y1="2" x2="16" y2="6"/>
                                <line x1="8" y1="2" x2="8" y2="6"/>
                                <line x1="3" y1="10" x2="21" y2="10"/>
                            </svg>
                            <span>${formatDate(task.deadline)}</span>
                        </div>
                        <div class="task-assignee">
                            <img src="https://ui-avatars.com/api/?name=${task.assignedTo}&background=3b82f6&color=fff&size=24" 
                                 alt="${task.assignedTo}" 
                                 class="assignee-avatar"
                                 title="${task.assignedTo}">
                        </div>
                    </div>
                    ${project ? `<div style="margin-top: var(--spacing-sm);"><span class="badge badge-gray" style="font-size: 0.7rem;">${project.name}</span></div>` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// Initialize drag and drop
function initializeDragAndDrop() {
    const taskCards = document.querySelectorAll('.task-card');
    const containers = document.querySelectorAll('.tasks-container');

    taskCards.forEach(card => {
        card.addEventListener('dragstart', handleDragStart);
        card.addEventListener('dragend', handleDragEnd);
    });

    containers.forEach(container => {
        container.addEventListener('dragover', handleDragOver);
        container.addEventListener('drop', handleDrop);
        container.addEventListener('dragleave', handleDragLeave);
    });
}

let draggedElement = null;

function handleDragStart(e) {
    draggedElement = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.innerHTML);
}

function handleDragEnd(e) {
    this.classList.remove('dragging');

    // Remove drag-over class from all containers
    document.querySelectorAll('.tasks-container').forEach(container => {
        container.classList.remove('drag-over');
    });
}

function handleDragOver(e) {
    if (e.preventDefault) {
        e.preventDefault();
    }
    e.dataTransfer.dropEffect = 'move';
    this.classList.add('drag-over');
    return false;
}

function handleDragLeave(e) {
    this.classList.remove('drag-over');
}

function handleDrop(e) {
    if (e.stopPropagation) {
        e.stopPropagation();
    }

    this.classList.remove('drag-over');

    if (draggedElement) {
        const taskId = parseInt(draggedElement.dataset.taskId);
        const newStatus = this.closest('.kanban-column').dataset.status;

        // Update task status
        updateTaskStatus(taskId, newStatus);
    }

    return false;
}

// Update task status
async function updateTaskStatus(taskId, newStatus) {
    await updateTask(taskId, { status: newStatus });

    // Show success message
    showToast(window.i18n.get('msg_task_moved', { status: newStatus.replace('_', ' ') }));

    // Reload tasks
    loadTasks();
}

// Open task detail modal
async function openTaskDetail(taskId) {
    const tasks = await getTasks();
    const projects = await getProjects();
    const comments = await getComments();
    const allLabels = await getLabels();

    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const project = projects.find(p => p.id === task.projectId);
    const taskComments = comments.filter(c => c.taskId === taskId);

    const modal = document.getElementById('taskModal');
    const modalTitle = document.getElementById('taskModalTitle');
    const modalBody = document.getElementById('taskModalBody');

    modalTitle.textContent = task.title;

    // Get task labels
    const taskLabels = task.labelIds ? task.labelIds.map(labelId =>
        allLabels.find(l => l.id === labelId)
    ).filter(Boolean) : [];

    modalBody.innerHTML = `
        <div class="task-detail-grid">
            <div class="task-detail-main">
                ${taskLabels.length > 0 ? `
                    <div class="detail-section">
                        <h3>Labels</h3>
                        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                            ${taskLabels.map(label => `
                                <span class="badge" style="background: ${label.color}; color: white; padding: 0.375rem 0.75rem;">
                                    ${label.name}
                                </span>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <div class="detail-section">
                    <h3>Description</h3>
                    <p style="color: rgba(255, 255, 255, 0.8); line-height: 1.6;">${task.description}</p>
                </div>

                ${task.checklist && task.checklist.length > 0 ? `
                    <div class="detail-section">
                        <h3>Checklist</h3>
                        <div class="checklist-items">
                            ${task.checklist.map((item, index) => `
                                <div class="checklist-item">
                                    <input type="checkbox" 
                                           id="check-${item.id}" 
                                           ${item.completed ? 'checked' : ''}
                                           onchange="toggleChecklistItem(${taskId}, ${item.id})">
                                    <label for="check-${item.id}" style="color: rgba(255, 255, 255, ${item.completed ? '0.5' : '0.9'}); ${item.completed ? 'text-decoration: line-through;' : ''}">${item.text}</label>
                                </div>
                            `).join('')}
                        </div>
                        <div class="checklist-progress-summary">
                            ${task.checklist.filter(i => i.completed).length}/${task.checklist.length} completed
                        </div>
                    </div>
                ` : ''}

                <div class="detail-section">
                    <h3>Comments & Activity</h3>
                    <div class="comments-list">
                        ${taskComments.map(comment => `
                            <div class="comment-item">
                                <img src="https://ui-avatars.com/api/?name=${comment.userName}&background=3b82f6&color=fff" 
                                     alt="${comment.userName}" 
                                     class="comment-avatar">
                                <div class="comment-content">
                                    <div class="comment-header">
                                        <span class="comment-author">${comment.userName}</span>
                                        <span class="comment-time">${formatRelativeTime(comment.createdAt)}</span>
                                    </div>
                                    <p class="comment-text">${highlightMentions(comment.comment)}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="comment-form">
                        <textarea class="comment-input" placeholder="Write a comment... Use @ to mention someone"></textarea>
                        <button class="btn btn-primary" onclick="addComment(${taskId})">
                            <span>Post</span>
                        </button>
                    </div>
                </div>

                <div class="detail-section">
                    <h3>Attachments</h3>
                    <div class="files-list">
                        <div class="file-item">
                            <div class="file-icon">PDF</div>
                            <div class="file-info">
                                <div class="file-name">requirements.pdf</div>
                                <div class="file-size">2.4 MB</div>
                            </div>
                        </div>
                        <div class="file-item">
                            <div class="file-icon">IMG</div>
                            <div class="file-info">
                                <div class="file-name">mockup.png</div>
                                <div class="file-size">1.8 MB</div>
                            </div>
                        </div>
                    </div>
                    <button class="btn btn-secondary" style="margin-top: var(--spacing-md); width: 100%;">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="17 8 12 3 7 8"/>
                            <line x1="12" y1="3" x2="12" y2="15"/>
                        </svg>
                        <span>Upload File</span>
                    </button>
                </div>
            </div>

            <div class="task-detail-sidebar">
                <div class="detail-section">
                    <h3>Details</h3>
                    <div class="detail-info-item">
                        <span class="detail-info-label">Status</span>
                        <span class="detail-info-value">${getStatusBadge(task.status)}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-info-label">Priority</span>
                        <span class="detail-info-value">${getPriorityBadge(task.priority)}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-info-label">Assigned To</span>
                        <span class="detail-info-value">${task.assignedTo}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-info-label">Deadline</span>
                        <span class="detail-info-value">${formatDate(task.deadline)}</span>
                    </div>
                    <div class="detail-info-item">
                        <span class="detail-info-label">Project</span>
                        <span class="detail-info-value">${project ? project.name : 'N/A'}</span>
                    </div>
                </div>

                ${currentUser.role === 'admin' || task.assignedTo === currentUser.username ? `
                    <div class="detail-section">
                        <h3>Actions</h3>
                        <button class="btn btn-primary" style="width: 100%; margin-bottom: var(--spacing-sm);" onclick="document.getElementById('taskModal').classList.remove('show'); editTask(${taskId});">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                            <span>Edit Task</span>
                        </button>
                        <button class="btn btn-danger" style="width: 100%;" onclick="document.getElementById('taskModal').classList.remove('show'); deleteTask(${taskId});">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                            <span>Delete Task</span>
                        </button>
                    </div>
                ` : ''}
            </div>
        </div>
    `;

    modal.classList.add('show');
}

// Highlight mentions in comments
function highlightMentions(text) {
    return text.replace(/@(\w+)/g, '<span class="mention">@$1</span>');
}

// Add comment (placeholder)
function addComment(taskId) {
    showToast(window.i18n.get('alert_write_comment'));
}

// Toggle checklist item
async function toggleChecklistItem(taskId, itemId) {
    const tasks = await getTasks();
    const task = tasks.find(t => t.id === taskId);

    if (task && task.checklist) {
        const item = task.checklist.find(i => i.id === itemId);
        if (item) {
            item.completed = !item.completed;
            await updateTask(taskId, { checklist: task.checklist });

            // Reload the modal to show updated progress
            openTaskDetail(taskId);

            // Also reload the kanban board to update progress bars
            loadTasks();
        }
    }
}

// Close modal
document.getElementById('closeTaskModal').addEventListener('click', function () {
    document.getElementById('taskModal').classList.remove('show');
});

// Close modal when clicking outside
document.getElementById('taskModal').addEventListener('click', function (e) {
    if (e.target === this) {
        this.classList.remove('show');
    }
});

// Show toast notification
function showToast(message) {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        background: var(--gray-900);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-xl);
        z-index: 10000;
        animation: slideInUp 0.3s ease-out;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Load project options for task form
async function loadProjectOptions() {
    const projects = await getProjects();
    const projectSelect = document.getElementById('taskProject');

    projects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.id;
        option.textContent = project.name;
        projectSelect.appendChild(option);
    });
}

// Open new task modal
document.getElementById('newTaskBtn').addEventListener('click', function () {
    document.getElementById('taskFormModalTitle').textContent = window.i18n.get('modal_new_task_title');
    document.getElementById('taskSubmitText').textContent = window.i18n.get('btn_create_task');
    document.getElementById('taskForm').reset();
    document.getElementById('taskId').value = '';

    // Set default deadline (7 days from now)
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 7);
    document.getElementById('taskDeadline').value = deadline.toISOString().split('T')[0];

    document.getElementById('taskFormModal').classList.add('show');
});

// Edit task function
async function editTask(taskId) {
    const task = await getTaskById(taskId);

    if (task) {
        document.getElementById('taskFormModalTitle').textContent = window.i18n.get('modal_edit_task_title');
        document.getElementById('taskSubmitText').textContent = window.i18n.get('btn_update_task');
        document.getElementById('taskId').value = task.id;
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value = task.description;
        document.getElementById('taskProject').value = task.projectId;
        document.getElementById('taskAssignee').value = task.assignedTo;
        document.getElementById('taskStatus').value = task.status;
        document.getElementById('taskPriority').value = task.priority;
        document.getElementById('taskDeadline').value = task.deadline;

        document.getElementById('taskFormModal').classList.add('show');
    }
}

// Delete task function
function deleteTask(taskId) {
    if (confirm(window.i18n.get('confirm_delete_task'))) {
        deleteTaskById(taskId).then(() => {
            showToast(window.i18n.get('msg_task_deleted'));
            loadTasks();
        });
    }
}

// Handle task form submission
document.getElementById('taskForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const taskId = document.getElementById('taskId').value;
    const taskData = {
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        projectId: parseInt(document.getElementById('taskProject').value),
        assignedTo: document.getElementById('taskAssignee').value,
        status: document.getElementById('taskStatus').value,
        priority: document.getElementById('taskPriority').value,
        deadline: document.getElementById('taskDeadline').value
    };

    if (taskId) {
        // Update existing task
        await updateTask(parseInt(taskId), taskData);
        showToast(window.i18n.get('msg_task_updated'));
    } else {
        // Create new task
        await createTask(taskData);
        showToast(window.i18n.get('msg_task_created'));
    }

    document.getElementById('taskFormModal').classList.remove('show');
    loadTasks();
});

// Close task form modal handlers
document.getElementById('closeTaskFormModal').addEventListener('click', function () {
    document.getElementById('taskFormModal').classList.remove('show');
});

document.getElementById('cancelTaskBtn').addEventListener('click', function () {
    document.getElementById('taskFormModal').classList.remove('show');
});

document.getElementById('taskFormModal').addEventListener('click', function (e) {
    if (e.target === this) {
        this.classList.remove('show');
    }
});

// Note: Dropdown and Logout are handled by main.js
// but tasks.html uses specific IDs for some elements.
