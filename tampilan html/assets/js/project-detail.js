// Project Detail Page JavaScript

// Note: Auth, Header, Theme, and Notifications are handled by main.js

// Get project ID from URL
function getProjectIdFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return parseInt(urlParams.get('id'));
}

// Load project details
async function loadProjectDetails() {
    const projectId = getProjectIdFromURL();

    if (!projectId) {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: window.i18n.get('alert_project_not_found')
        }).then(() => {
            window.location.href = 'dashboard.html';
        });
        return;
    }

    const projects = await getProjects();
    const project = projects.find(p => p.id === projectId);

    if (!project) {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: window.i18n.get('alert_project_not_found')
        }).then(() => {
            window.location.href = 'dashboard.html';
        });
        return;
    }

    // Update page title
    document.title = `${project.name} - Project Manager`;

    // Update project banner title
    const projectBannerTitle = document.getElementById('projectBannerTitle');
    if (projectBannerTitle) {
        projectBannerTitle.textContent = project.name;
    }

    // Show "Add Task" button for admin users
    const currentUser = checkAuth();
    if (currentUser && currentUser.role === 'admin') {
        const addTaskBtn = document.getElementById('addTaskBtn');
        if (addTaskBtn) {
            addTaskBtn.style.display = 'block';
        }
    }

    // Load activity feed and sidebar
    await loadActivityFeed(project.id);
    loadSidebarWidgets();
}

// Load activity feed
async function loadActivityFeed(projectId) {
    const activityFeed = document.getElementById('activityFeed');
    if (!activityFeed) return;

    const tasks = await getTasks();
    const projectTasks = tasks.filter(t => t.projectId === projectId);

    if (projectTasks.length === 0) {
        activityFeed.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-text">${window.i18n.get('activity_empty')}</div>
            </div>
        `;
        return;
    }

    // Sort tasks by deadline (most recent first)
    projectTasks.sort((a, b) => new Date(b.deadline) - new Date(a.deadline));

    const currentUser = checkAuth();
    const isAdmin = currentUser && currentUser.role === 'admin';

    activityFeed.innerHTML = projectTasks.map(task => {
        const taskDate = new Date(task.deadline);
        const formattedDate = formatDate(task.deadline);

        const actionButtons = isAdmin ? `
            <div class="activity-card-actions">
                <button class="action-btn action-btn-edit" onclick="event.preventDefault(); event.stopPropagation(); openTaskModal('edit', ${task.id});" title="Edit Task">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                </button>
                <button class="action-btn action-btn-delete" onclick="event.preventDefault(); event.stopPropagation(); deleteTask(${task.id});" title="Delete Task">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        ` : '';

        // Get creator name from task data or fallback to current user
        const creatorName = task.creator ? task.creator.name : (currentUser ? currentUser.name : 'Unknown');

        return `
            <a href="task-detail.html?id=${task.id}" class="activity-card" style="text-decoration: none; color: inherit;">
                <div class="activity-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 11l3 3L22 4" />
                        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                    </svg>
                </div>
                <div class="activity-content">
                    <div class="activity-author">${window.i18n.get('activity_task_created', { user: creatorName, task: task.title })}</div>
                    <div class="activity-timestamp">${formattedDate}</div>
                </div>
                ${actionButtons}
            </a>
        `;
    }).join('');
}

// Load sidebar widgets
function loadSidebarWidgets() {
    // Update time
    updateTime();
    setInterval(updateTime, 1000);

    // Load reminders
    loadReminders();
}

// Update time display
function updateTime() {
    const timeDisplay = document.getElementById('currentTime');
    if (!timeDisplay) return;

    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
    const timeStr = now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
    });

    timeDisplay.textContent = `${dateStr} ${timeStr}`;
}

// Load reminders
async function loadReminders() {
    const reminderList = document.getElementById('reminderList');
    if (!reminderList) return;

    const projectId = getProjectIdFromURL();
    const tasks = await getTasks();
    const projectTasks = tasks.filter(t => t.projectId === projectId && t.status !== 'done');

    // Get upcoming tasks (next 7 days)
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const upcomingTasks = projectTasks.filter(t => {
        const deadline = new Date(t.deadline);
        return deadline >= now && deadline <= nextWeek;
    }).sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    if (upcomingTasks.length === 0) {
        reminderList.innerHTML = `
            <div style="text-align: center; padding: 1rem; color: #64748b; font-size: 0.875rem;">
                ${window.i18n.get('reminder_empty')}
            </div>
        `;
        return;
    }

    reminderList.innerHTML = upcomingTasks.slice(0, 4).map(task => {
        const daysLeft = Math.ceil((new Date(task.deadline) - now) / (1000 * 60 * 60 * 24));
        const iconColors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b'];
        const iconColor = iconColors[Math.floor(Math.random() * iconColors.length)];

        return `
            <div class="reminder-item">
                <div class="reminder-icon" style="background: ${iconColor}">
                    ${task.title.substring(0, 2).toUpperCase()}
                </div>
                <div class="reminder-content">
                    <div class="reminder-title">${task.title}</div>
                    <div class="reminder-meta">${window.i18n.get('reminder_meta', { days: daysLeft })}</div>
                </div>
            </div>
        `;
    }).join('');
}

// Add Priority button
const addPriorityBtn = document.getElementById('addPriorityBtn');
if (addPriorityBtn) {
    addPriorityBtn.addEventListener('click', function () {
        const projectId = getProjectIdFromURL();

        if (!projectId) return;

        // Get priority projects from localStorage
        const priorities = localStorage.getItem('priorityProjects');
        const priorityList = priorities ? JSON.parse(priorities) : [];

        // Check if already in priority list
        if (priorityList.includes(projectId)) {
            Swal.fire({
                icon: 'info',
                title: 'Info',
                text: window.i18n.get('msg_priority_exists')
            });
            return;
        }

        // Add to priority list
        priorityList.push(projectId);
        localStorage.setItem('priorityProjects', JSON.stringify(priorityList));

        // Update button text
        addPriorityBtn.textContent = window.i18n.get('btn_priority_added');
        addPriorityBtn.style.background = '#16a34a';
        addPriorityBtn.style.cursor = 'default';
        addPriorityBtn.disabled = true;

        // Show success message
        Swal.fire({
            icon: 'success',
            title: 'Success',
            text: window.i18n.get('msg_priority_success'),
            timer: 1500,
            showConfirmButton: false
        });
    });

    // Check if already in priority on page load
    const projectId = getProjectIdFromURL();
    if (projectId) {
        const priorities = localStorage.getItem('priorityProjects');
        const priorityList = priorities ? JSON.parse(priorities) : [];

        if (priorityList.includes(projectId)) {
            addPriorityBtn.textContent = window.i18n.get('btn_priority_exists');
            addPriorityBtn.style.background = '#16a34a';
            addPriorityBtn.style.cursor = 'default';
            addPriorityBtn.disabled = true;
        }
    }
}

// Add Task button event listener (Admin only)
const addTaskBtn = document.getElementById('addTaskBtn');
if (addTaskBtn) {
    addTaskBtn.addEventListener('click', function (e) {
        e.preventDefault(); // Prevent any default behavior
        const projectId = getProjectIdFromURL();
        if (projectId) {
            openTaskModal('create', null, projectId);
        }
    });
}

// ===== TASK MODAL FUNCTIONS =====

// Load developers for assignment dropdown
async function loadDevelopers() {
    const assignedToSelect = document.getElementById('taskAssignedTo');
    if (!assignedToSelect) return;

    try {
        // Fetch all users and filter developers
        const response = await apiRequest('/auth/users', { method: 'GET' });

        if (response.success && response.data) {
            const developers = response.data.filter(user => user.role === 'developer');

            // Clear existing options except the first one
            assignedToSelect.innerHTML = '<option value="">-- Select Developer --</option>';

            // Add developer options
            developers.forEach(dev => {
                const option = document.createElement('option');
                option.value = dev.id;
                option.textContent = dev.name || dev.username;
                assignedToSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Failed to load developers:', error);
    }
}

// Open task modal
async function openTaskModal(mode, taskId = null, projectId = null) {
    const modal = document.getElementById('taskModalOverlay');
    const form = document.getElementById('taskForm');

    // Reset form
    form.reset();
    document.getElementById('taskId').value = '';
    document.getElementById('taskProjectId').value = projectId || getProjectIdFromURL();

    // Clear uploaded files
    modalUploadedFiles = [];
    const taskFilesList = document.getElementById('taskFilesList');
    if (taskFilesList) {
        taskFilesList.innerHTML = '';
        taskFilesList.style.display = 'none';
    }

    // Load developers for assignment dropdown
    await loadDevelopers();

    if (mode === 'create') {
        // Set default deadline to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        document.getElementById('taskDeadline').value = tomorrow.toISOString().split('T')[0];
    } else if (mode === 'edit' && taskId) {
        const task = await getTaskById(taskId);
        if (task) {
            document.getElementById('taskId').value = task.id;
            document.getElementById('taskProjectId').value = task.projectId;
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskDescription').value = task.description || '';
            document.getElementById('taskDeadline').value = task.deadline;
            // Hidden fields
            document.getElementById('taskPriority').value = task.priority;
            document.getElementById('taskStatus').value = task.status;
            document.getElementById('taskAssignedTo').value = task.assignedTo;
        }
    }

    modal.style.display = 'flex';
}

// Close task modal - removed duplicate, using the one at line 434


// Save task (create or update)
async function saveTask(event) {
    event.preventDefault();

    const taskId = document.getElementById('taskId').value;
    const projectId = document.getElementById('taskProjectId').value;
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const priority = document.getElementById('taskPriority').value;
    const status = document.getElementById('taskStatus').value;
    const assignedTo = document.getElementById('taskAssignedTo').value;
    const deadline = document.getElementById('taskDeadline').value;

    // Validation
    if (!title) {
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: window.i18n.get('label_task_title')
        });
        return;
    }

    if (!deadline) {
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: window.i18n.get('alert_select_deadline')
        });
        return;
    }

    const taskData = {
        projectId: parseInt(projectId),
        title,
        description,
        priority,
        status,
        assignedTo: assignedTo ? parseInt(assignedTo) : null,
        deadline
    };

    console.log('=== SAVE TASK DEBUG ===');
    console.log('Assigned To Value:', assignedTo);
    console.log('Assigned To (parsed):', assignedTo ? parseInt(assignedTo) : null);
    console.log('Task Data:', taskData);

    if (taskId) {
        // Update existing task
        await updateTask(parseInt(taskId), taskData);
        Swal.fire({
            icon: 'success',
            title: 'Updated!',
            text: window.i18n.get('msg_task_updated'),
            timer: 1500,
            showConfirmButton: false
        });
    } else {
        // Create new task
        const newTask = await createTask(taskData);

        // Upload files if any
        if (newTask && newTask.id && modalUploadedFiles && modalUploadedFiles.length > 0) {
            console.log('=== FILE UPLOAD DEBUG ===');
            console.log('New task ID:', newTask.id);
            console.log('Files to upload:', modalUploadedFiles.length);

            try {
                // Get current user ID
                const currentUser = JSON.parse(sessionStorage.getItem('user'));
                const uploadedBy = currentUser ? currentUser.id : 1;
                console.log('Uploaded by user ID:', uploadedBy);

                for (const file of modalUploadedFiles) {
                    console.log('Uploading file:', file.name);

                    const formData = new FormData();
                    formData.append('file', file);
                    formData.append('task_id', newTask.id);
                    formData.append('uploaded_by', uploadedBy);

                    const uploadResponse = await apiUploadTaskAttachment(formData);
                    console.log('Upload response:', uploadResponse);
                }
                console.log(`✅ Successfully uploaded ${modalUploadedFiles.length} files for task ${newTask.id}`);
            } catch (error) {
                console.error('❌ File upload error:', error);
                console.error('Error details:', error.message);
                // Don't show error to user, task was created successfully
            }
        } else {
            console.log('No files to upload or task creation failed');
            console.log('newTask:', newTask);
            console.log('modalUploadedFiles:', modalUploadedFiles);
        }

        Swal.fire({
            icon: 'success',
            title: 'Created!',
            text: window.i18n.get('msg_task_created'),
            timer: 1500,
            showConfirmButton: false
        });
    }

    closeTaskModal();
    await loadActivityFeed(parseInt(projectId));
}

// Delete task
function deleteTask(taskId) {
    Swal.fire({
        title: window.i18n.get('confirm_delete_task'),
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
        if (result.isConfirmed) {
            await deleteTaskById(taskId);
            Swal.fire({
                icon: 'success',
                title: 'Deleted!',
                text: window.i18n.get('msg_task_deleted'),
                timer: 1500,
                showConfirmButton: false
            });
            const projectId = getProjectIdFromURL();
            await loadActivityFeed(projectId);
        }
    });
}

// Modal event listeners
const taskForm = document.getElementById('taskForm');
const taskModalOverlay = document.getElementById('taskModalOverlay');
const addFileBtn = document.getElementById('addFileBtn');
const taskFileInput = document.getElementById('taskFileInput');
const taskFilesList = document.getElementById('taskFilesList');

// File upload handling
let modalUploadedFiles = [];

if (addFileBtn && taskFileInput) {
    addFileBtn.addEventListener('click', () => {
        taskFileInput.click();
    });

    taskFileInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        files.forEach(file => {
            modalUploadedFiles.push(file);
            addFileToList(file);
        });
        e.target.value = ''; // Reset input
    });
}

function addFileToList(file) {
    if (!taskFilesList) return;

    // Show file list container
    taskFilesList.style.display = 'block';

    const fileItem = document.createElement('div');
    fileItem.className = 'task-file-item';
    fileItem.dataset.fileName = file.name;

    fileItem.innerHTML = `
        <span class="task-file-name">${file.name}</span>
        <button type="button" class="task-file-remove">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
        </button>
    `;

    const removeBtn = fileItem.querySelector('.task-file-remove');
    removeBtn.addEventListener('click', () => {
        modalUploadedFiles = modalUploadedFiles.filter(f => f.name !== file.name);
        fileItem.remove();

        // Hide list if empty
        if (modalUploadedFiles.length === 0) {
            taskFilesList.style.display = 'none';
        }
    });

    taskFilesList.appendChild(fileItem);
}

if (taskForm) {
    taskForm.addEventListener('submit', saveTask);
}

if (taskModalOverlay) {
    taskModalOverlay.addEventListener('click', function (e) {
        if (e.target === taskModalOverlay) {
            closeTaskModal();
        }
    });
}

function closeTaskModal() {
    if (taskModalOverlay) {
        taskModalOverlay.style.display = 'none';
    }
    // Clear files
    modalUploadedFiles = [];
    if (taskFilesList) {
        taskFilesList.innerHTML = '';
        taskFilesList.style.display = 'none';
    }
}

// Initialize page
loadProjectDetails();
