// Dashboard specific functionality

// Check authentication and load user data
const currentUser = checkAuth();

(async function initDashboard() {
    if (currentUser) {
        // Load dashboard data (only if elements exist)
        if (document.getElementById('totalProjects')) {
            // These functions need to be defined/imported if they are from old dashboard logic
            // Assuming they are or will be updated. 
            // For now, protecting against undefined errors if they are legacy
            if (typeof loadDashboardStats === 'function') await loadDashboardStats();
            if (typeof loadProjects === 'function') await loadProjects();
            if (typeof loadActivityFeed === 'function') await loadActivityFeed();
        }
    }

    // Initialize new dashboard
    if (document.querySelector('.dashboard-new')) {
        await updateGreeting();
        await loadWorkspaces();
        await loadProgressTable();
        updateTime();
        await loadReminders();
        await loadPriorityProjects();

        // Update time every minute
        setInterval(updateTime, 60000);

        // Update greeting and reminders every 5 minutes
        setInterval(async () => {
            await updateGreeting();
            await loadReminders();
        }, 300000);
    }
})();

// Toggle user menu dropdown


// New project button (admin only)
const newProjectBtn = document.getElementById('newProjectBtn');
if (newProjectBtn) {
    newProjectBtn.addEventListener('click', function () {
        window.location.href = 'projects.html?action=new';
    });
}

// ===== NEW DASHBOARD FUNCTIONS =====

// Update greeting based on time of day
async function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = window.i18n ? window.i18n.get('dash_greet_morning') : 'Good Morning';

    if (hour >= 12 && hour < 18) {
        greeting = window.i18n ? window.i18n.get('dash_greet_afternoon') : 'Good Afternoon';
    } else if (hour >= 18) {
        greeting = window.i18n ? window.i18n.get('dash_greet_evening') : 'Good Evening';
    }

    const greetingText = document.getElementById('greetingText');
    if (greetingText) {
        // Remove data-i18n attribute to prevent i18n from overwriting our dynamic text
        greetingText.removeAttribute('data-i18n');

        // Use user's name if available, fallback to role
        const nameToDisplay = currentUser.name || currentUser.username || (currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1));
        greetingText.textContent = `${greeting}, ${nameToDisplay}`;
    }

    // Update task summary
    const tasks = await getTasks();
    const userTasks = tasks.filter(t => t.assignedTo === currentUser.username && t.status !== 'done');
    const taskCount = userTasks.length;

    const taskSummary = document.getElementById('taskSummary');
    if (taskSummary) {
        if (taskCount === 0) {
            taskSummary.textContent = window.i18n ? window.i18n.get('dash_task_0') : "Great job! You have no pending tasks. Keep up the good work!";
        } else if (taskCount === 1) {
            taskSummary.textContent = window.i18n ? window.i18n.get('dash_task_1') : "You have 1 task to do. Let's get it done!";
        } else {
            taskSummary.textContent = window.i18n ? window.i18n.get('dash_task_many', { count: taskCount }) : `You have ${taskCount} tasks to do. It's a bit of work for today! So let's do the best.`;
        }
    }
}

// Load workspace cards
async function loadWorkspaces() {
    const projects = await getProjects();
    const workspacesGrid = document.getElementById('workspacesGrid');

    if (!workspacesGrid) return;

    workspacesGrid.innerHTML = projects.map(project => `
        <div class="workspace-card" onclick="openProject(${project.id})">
            <div class="workspace-icon">
                <div style="width: 100%; height: 100%; background: linear-gradient(135deg, ${getProjectColor(project.id)} 0%, ${getProjectColor(project.id)}dd 100%); display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 1.5rem;">
                    ${project.name.charAt(0).toUpperCase()}
                </div>
            </div>
            <div class="workspace-name">${project.name}</div>
        </div>
    `).join('');
}

// Open specific project
function openProject(projectId) {
    window.location.href = `project-detail.html?id=${projectId}`;
}

// Get project color based on ID
function getProjectColor(id) {
    const colors = ['#4f7cff', '#ff6b6b', '#51cf66', '#ffd43b', '#ff6b9d', '#845ef7'];
    return colors[id % colors.length];
}

// Load progress table
async function loadProgressTable() {
    const projects = await getProjects();
    const tasks = await getTasks();
    const progressTableBody = document.getElementById('progressTableBody');

    if (!progressTableBody) return;

    progressTableBody.innerHTML = projects.map(project => {
        const projectTasks = tasks.filter(t => t.projectId === project.id);
        const completedTasks = projectTasks.filter(t => t.status === 'done' || t.status === 'completed').length;
        const totalTasks = projectTasks.length;
        const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        // Determine status based on project status
        let statusClass = 'to-do';
        let statusText = 'To Do';

        // Auto-set status to Done if progress is 100%
        if (progress === 100 && totalTasks > 0) {
            statusClass = 'done';
            statusText = window.i18n ? window.i18n.get('common_done') : 'Done';
        } else if (project.status === 'in_progress') {
            statusClass = 'on-progress';
            statusText = window.i18n ? window.i18n.get('common_inprogress') : 'On Progress';
        } else if (project.status === 'done' || project.status === 'completed') {
            statusClass = 'done';
            statusText = window.i18n ? window.i18n.get('common_done') : 'Done';
        } else if (project.status === 'planning') {
            statusClass = 'to-do';
            statusText = window.i18n ? window.i18n.get('common_planning') : 'Planning';
        } else {
            statusText = window.i18n ? window.i18n.get('common_todo') : 'To Do';
        }

        return `
            <tr>
                <td>${project.name}</td>
                <td>
                    <div class="progress-cell">
                        <div class="progress-bar-wrapper">
                            <div class="progress-bar-fill" style="width: ${progress}%"></div>
                        </div>
                        <span class="progress-percentage">${progress}%</span>
                    </div>
                </td>
                <td>
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </td>
            </tr>
        `;
    }).join('');
}

// Update current time
function updateTime() {
    const timeDisplay = document.getElementById('currentTime');
    if (!timeDisplay) return;

    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');

    timeDisplay.textContent = `${day}/${month}/${year} ${hours}:${minutes}`;
}

// Load reminders
async function loadReminders() {
    const reminderList = document.getElementById('reminderList');
    if (!reminderList) return;

    const tasks = await getTasks();
    const projects = await getProjects();

    // Get upcoming tasks (deadline within 3 days)
    const now = new Date();
    const threeDaysFromNow = new Date(now.getTime() + (3 * 24 * 60 * 60 * 1000));

    const upcomingTasks = tasks.filter(t => {
        const deadline = new Date(t.deadline);
        return deadline >= now && deadline <= threeDaysFromNow && t.status !== 'done';
    }).sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    if (upcomingTasks.length === 0) {
        reminderList.innerHTML = `
            <div style="text-align: center; padding: var(--spacing-lg); color: var(--gray-500);">
                <p style="font-size: 0.875rem;">${window.i18n ? window.i18n.get('dash_reminder_empty') : 'No upcoming deadlines'}</p>
            </div>
        `;
        return;
    }

    reminderList.innerHTML = upcomingTasks.slice(0, 5).map(task => {
        const project = projects.find(p => p.id === task.projectId);
        const deadline = new Date(task.deadline);
        const daysLeft = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));

        let timeText = '';
        if (daysLeft === 0) {
            timeText = window.i18n ? window.i18n.get('dash_due_today') : 'Due today';
        } else if (daysLeft === 1) {
            timeText = window.i18n ? window.i18n.get('dash_1_day_left') : '1 day left';
        } else {
            timeText = window.i18n ? window.i18n.get('dash_days_left', { days: daysLeft }) : `${daysLeft} days left`;
        }

        return `
            <div class="reminder-item">
                <div class="reminder-icon">
                    ${project ? project.name.charAt(0).toUpperCase() : '📋'}
                </div>
                <div class="reminder-content">
                    <div class="reminder-title">${project ? project.name : 'Unknown Project'}</div>
                    <div class="reminder-time">Task: ${task.title} • ${timeText}</div>
                </div>
            </div>
        `;
    }).join('');
}



// ===== PRIORITY PROJECT MANAGEMENT =====

// Get priority projects from localStorage
function getPriorityProjects() {
    const priorities = localStorage.getItem('priorityProjects');
    return priorities ? JSON.parse(priorities) : [];
}

// Save priority projects to localStorage
function savePriorityProjects(priorities) {
    localStorage.setItem('priorityProjects', JSON.stringify(priorities));
}

// Load priority projects
async function loadPriorityProjects() {
    const priorityList = document.getElementById('priorityList');
    if (!priorityList) return;

    const priorities = getPriorityProjects();
    const projects = await getProjects();

    if (priorities.length === 0) {
        priorityList.innerHTML = `
            <div style="text-align: center; padding: var(--spacing-lg); color: var(--gray-500);">
                <p style="font-size: 0.875rem;">${window.i18n ? window.i18n.get('dash_priority_empty') : 'No priority projects yet'}</p>
                <p style="font-size: 0.75rem; margin-top: 0.25rem;">${window.i18n ? window.i18n.get('dash_priority_start') : 'Click "Add Priority" to get started'}</p>
            </div>
        `;
        return;
    }

    priorityList.innerHTML = priorities.map(priorityId => {
        const project = projects.find(p => p.id === priorityId);
        if (!project) return '';

        // Note: calling getTasks() inside map with await would trigger multiple calls.
        // Better to get all tasks once before mapping.
        // But since we can't await inside the map callback easily without Promise.all,
        // let's fetch 'all tasks' outside.
        // Wait, I can't await inside strict map join.
        // I will refactor to fetch tasks FIRST.
        return ''; // Placeholder, will fix below
    }).join('');

    // BETTER IMPLEMENTATION for async map
    const tasks = await getTasks();

    const priorityHTML = priorities.map(priorityId => {
        const project = projects.find(p => p.id === priorityId);
        if (!project) return '';

        const projectTasks = tasks.filter(t => t.projectId === project.id);
        const completedTasks = projectTasks.filter(t => t.status === 'done').length;
        const totalTasks = projectTasks.length;
        const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        return `
            <div class="priority-item" onclick="openProject(${project.id})">
                <div class="priority-item-content">
                    <div class="priority-item-title">${project.name}</div>
                    <div class="priority-item-meta">${progress}% complete • ${completedTasks}/${totalTasks} tasks</div>
                </div>
                <button class="priority-item-remove" onclick="event.stopPropagation(); removePriorityProject(${project.id})" title="Remove from priority">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
        `;
    }).join('');

    priorityList.innerHTML = priorityHTML;
}

// Add priority project
function addPriorityProject(projectId) {
    const priorities = getPriorityProjects();

    // Check if already in priority list
    if (priorities.includes(projectId)) {
        Swal.fire({
            icon: 'info',
            title: 'Already Added',
            text: window.i18n ? window.i18n.get('msg_priority_exists') : 'This project is already in your priority list!'
        });
        return;
    }

    // Add to priority list
    priorities.push(projectId);
    savePriorityProjects(priorities);

    // Reload priority list
    loadPriorityProjects();

    // Close modal
    closePriorityModal();
}

// Remove priority project
function removePriorityProject(projectId) {
    const priorities = getPriorityProjects();
    const updatedPriorities = priorities.filter(id => id !== projectId);
    savePriorityProjects(updatedPriorities);
    loadPriorityProjects();
}

// Open priority modal
async function openPriorityModal() {
    const modal = document.getElementById('priorityModal');
    const projectList = document.getElementById('priorityProjectList');

    if (!modal || !projectList) return;

    const projects = await getProjects();
    const priorities = getPriorityProjects();

    // Filter out already prioritized projects
    const availableProjects = projects.filter(p => !priorities.includes(p.id));

    if (availableProjects.length === 0) {
        projectList.innerHTML = `
            <div style="text-align: center; padding: var(--spacing-xl); color: var(--gray-500);">
                <p style="font-size: 0.875rem;">${window.i18n ? window.i18n.get('dash_priority_all_added') : 'All projects are already prioritized!'}</p>
            </div>
        `;
    } else {
        projectList.innerHTML = availableProjects.map(project => {
            const statusText = project.status === 'in_progress' ? (window.i18n ? window.i18n.get('common_inprogress') : 'In Progress') :
                project.status === 'done' ? (window.i18n ? window.i18n.get('common_completed') : 'Completed') :
                    project.status === 'planning' ? (window.i18n ? window.i18n.get('common_planning') : 'Planning') : (window.i18n ? window.i18n.get('common_todo') : 'To Do');

            return `
                <div class="priority-project-item" onclick="addPriorityProject(${project.id})">
                    <div class="priority-project-icon" style="background: linear-gradient(135deg, ${getProjectColor(project.id)} 0%, ${getProjectColor(project.id)}dd 100%);">
                        ${project.name.charAt(0).toUpperCase()}
                    </div>
                    <div class="priority-project-info">
                        <div class="priority-project-name">${project.name}</div>
                        <div class="priority-project-status">${statusText} • ${project.progress}% complete</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    modal.classList.add('show');
}

// Close priority modal
function closePriorityModal() {
    const modal = document.getElementById('priorityModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

// Event listeners for priority modal
const addPriorityBtn = document.getElementById('addPriorityBtn');
if (addPriorityBtn) {
    addPriorityBtn.addEventListener('click', openPriorityModal);
}

const closePriorityModalBtn = document.getElementById('closePriorityModal');
if (closePriorityModalBtn) {
    closePriorityModalBtn.addEventListener('click', closePriorityModal);
}

// Close modal when clicking outside
const priorityModal = document.getElementById('priorityModal');
if (priorityModal) {
    priorityModal.addEventListener('click', function (e) {
        if (e.target === priorityModal) {
            closePriorityModal();
        }
    });
}
