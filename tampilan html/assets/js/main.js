// Global utility functions and shared data

// Theme Management
function initializeTheme() {
    const settings = JSON.parse(localStorage.getItem('userSettings')) || {};
    const theme = settings.appearance?.theme || 'light';
    applyTheme(theme);
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}

// Initialize theme immediately
initializeTheme();

// Check authentication
function checkAuth() {
    const user = sessionStorage.getItem('currentUser');
    if (!user) {
        // Redirect to login page (assuming this script is running from pages/ directory)
        window.location.href = '../../index.html';
        return null;
    }
    const userData = JSON.parse(user);

    // Apply role class to body
    if (userData.role) {
        document.body.classList.add(`role-${userData.role}`);
    }

    return userData;
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('id-ID', options);
}

// Format relative time
function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (window.i18n) {
        if (diffMins < 1) return window.i18n.get('time_just_now');
        if (diffMins < 60) return window.i18n.get('time_mins_ago', { mins: diffMins });
        if (diffHours < 24) return window.i18n.get('time_hours_ago', { hours: diffHours });
        if (diffDays < 7) return window.i18n.get('time_days_ago', { days: diffDays });
    }
    return formatDate(dateString);
}

// Get status badge HTML
function getStatusBadge(status) {
    const badges = {
        'todo': `<span class="badge badge-gray">${window.i18n ? window.i18n.get('status_todo') : 'To Do'}</span>`,
        'in_progress': `<span class="badge badge-primary">${window.i18n ? window.i18n.get('status_inprogress') : 'In Progress'}</span>`,
        'done': `<span class="badge badge-success">${window.i18n ? window.i18n.get('status_done') : 'Done'}</span>`,
        'planning': `<span class="badge badge-warning">${window.i18n ? window.i18n.get('status_planning') : 'Planning'}</span>`,
        'open': `<span class="badge badge-danger">${window.i18n ? window.i18n.get('status_open') : 'Open'}</span>`,
        'closed': `<span class="badge badge-success">${window.i18n ? window.i18n.get('status_closed') : 'Closed'}</span>`
    };
    return badges[status] || status;
}

// Get priority badge HTML
function getPriorityBadge(priority) {
    const badges = {
        'low': `<span class="badge" style="background: #d1fae5; color: #065f46;">${window.i18n ? window.i18n.get('priority_low') : 'Low'}</span>`,
        'medium': `<span class="badge" style="background: #fef3c7; color: #92400e;">${window.i18n ? window.i18n.get('priority_medium') : 'Medium'}</span>`,
        'high': `<span class="badge" style="background: #fee2e2; color: #991b1b;">${window.i18n ? window.i18n.get('priority_high') : 'High'}</span>`
    };
    return badges[priority] || priority;
}

// ===== DATA FETCHING FUNCTIONS (Backend API Only) =====

// Get all projects from backend
async function getProjects() {
    try {
        const response = await apiGetWorkspaces();
        if (response.success) {
            // Transform workspace data to match frontend project structure
            return response.data.map(workspace => ({
                id: workspace.id,
                name: workspace.name,
                description: workspace.description || '',
                status: workspace.status || 'planning',
                progress: workspace.progress || 0,
                startDate: workspace.created_at?.split('T')[0] || '',
                endDate: workspace.updated_at?.split('T')[0] || '',
                totalTasks: workspace.tasks?.length || 0,
                completedTasks: workspace.tasks?.filter(t => t.status === 'done').length || 0,
                team: ['admin', 'developer'],
                priority: 'medium'
            }));
        }
    } catch (error) {
        console.error('Error fetching projects:', error);
    }
    return [];
}

// Get all tasks from backend
async function getTasks() {
    try {
        const response = await apiGetTasks();
        if (response.success) {
            // Transform task data to match frontend structure
            return response.data.map(task => ({
                id: task.id,
                projectId: task.workspace_id,
                title: task.title,
                description: task.description || '',
                status: task.status || 'to_do',
                priority: task.priority || 'medium',
                assignedTo: task.assigned_to || 'developer',
                createdBy: task.created_by || 'admin',
                deadline: task.due_date?.split('T')[0] || '',
                createdAt: task.created_at?.split('T')[0] || '',
                labelIds: [],
                cover: null,
                checklist: []
            }));
        }
    } catch (error) {
        console.error('Error fetching tasks:', error);
    }
    return [];
}

// Get task by ID
async function getTaskById(taskId) {
    try {
        const response = await apiGetTask(taskId);
        if (response.success) {
            const task = response.data;
            return {
                id: task.id,
                projectId: task.workspace_id,
                title: task.title,
                description: task.description || '',
                status: task.status || 'to_do',
                priority: task.priority || 'medium',
                assignedTo: task.assigned_to,
                createdBy: task.created_by,
                deadline: task.due_date?.split('T')[0] || '',
                createdAt: task.created_at?.split('T')[0] || '',
                labelIds: [],
                cover: null,
                checklist: []
            };
        }
    } catch (error) {
        console.error('Error fetching task:', error);
    }
    return null;
}

// Create new task
async function createTask(taskData) {
    try {
        // Convert status from frontend format to backend format
        const statusMap = {
            'todo': 'to_do',
            'to_do': 'to_do',
            'in_progress': 'in_progress',
            'inprogress': 'in_progress',
            'completed': 'completed',
            'done': 'completed'
        };
        const backendStatus = statusMap[taskData.status] || 'to_do';

        // Handle assigned_to - convert empty string to null
        const assignedTo = taskData.assignedTo && taskData.assignedTo !== '' ? parseInt(taskData.assignedTo) : null;

        const response = await apiCreateTask({
            workspace_id: taskData.projectId,
            title: taskData.title,
            description: taskData.description || '',
            status: backendStatus,
            priority: taskData.priority || 'medium',
            assigned_to: assignedTo,
            due_date: taskData.deadline,
            created_by: sessionStorage.getItem('currentUser') ? JSON.parse(sessionStorage.getItem('currentUser')).id : 1
        });

        if (response.success) {
            return response.data;
        }
    } catch (error) {
        console.error('Error creating task:', error);
        throw error;
    }
    return null;
}

// Update existing task
async function updateTask(taskId, taskData) {
    try {
        // Convert status from frontend format to backend format
        const statusMap = {
            'todo': 'to_do',
            'to_do': 'to_do',
            'in_progress': 'in_progress',
            'inprogress': 'in_progress',
            'completed': 'completed',
            'done': 'completed'
        };
        const backendStatus = statusMap[taskData.status] || taskData.status;

        // Handle assigned_to - convert empty string to null
        const assignedTo = taskData.assignedTo && taskData.assignedTo !== '' ? parseInt(taskData.assignedTo) : null;

        const response = await apiUpdateTask(taskId, {
            title: taskData.title,
            description: taskData.description || '',
            status: backendStatus,
            priority: taskData.priority,
            assigned_to: assignedTo,
            due_date: taskData.deadline
        });

        if (response.success) {
            return response.data;
        }
    } catch (error) {
        console.error('Error updating task:', error);
        throw error;
    }
    return null;
}

// Delete task by ID
async function deleteTaskById(taskId) {
    try {
        const response = await apiDeleteTask(taskId);
        return response.success;
    } catch (error) {
        console.error('Error deleting task:', error);
        return false;
    }
}

// ===== SHARED HEADER FUNCTIONALITY =====

// Initialize header elements and event listeners
document.addEventListener('DOMContentLoaded', function () {
    const currentUser = checkAuth();

    if (currentUser) {
        // Update user info in header
        const userNameEl = document.getElementById('userName');
        const userRoleEl = document.getElementById('userRole');
        const userAvatarEl = document.getElementById('userAvatar');

        if (userNameEl) userNameEl.textContent = currentUser.name;
        if (userRoleEl) userRoleEl.textContent = currentUser.role;
        if (userAvatarEl) userAvatarEl.src = currentUser.avatar;

        // Update user menu dropdown
        const userMenuName = document.getElementById('userMenuName');
        const userMenuEmail = document.getElementById('userMenuEmail');
        const userMenuAvatar = document.getElementById('userMenuAvatar');

        if (userMenuName) userMenuName.textContent = currentUser.name;
        if (userMenuEmail) userMenuEmail.textContent = currentUser.username + '@company.com';
        if (userMenuAvatar) userMenuAvatar.src = currentUser.avatar;

        // Show/hide admin-only elements
        const newProjectBtn = document.getElementById('newProjectBtn');
        if (newProjectBtn) {
            newProjectBtn.style.display = 'flex'; // Both roles can create projects
        }

        if (currentUser.role === 'admin') {
            const adminOnlyNav = document.querySelectorAll('.admin-only');
            adminOnlyNav.forEach(el => el.style.display = 'flex');
        }
    }

    // Toggle user menu dropdown
    const userMenuBtn = document.getElementById('userMenuBtn');
    const userMenuDropdown = document.getElementById('userMenuDropdown');

    if (userMenuBtn && userMenuDropdown) {
        userMenuBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            userMenuDropdown.classList.toggle('show');

            // Close notification dropdown if open
            const notificationDropdown = document.getElementById('notificationDropdown');
            if (notificationDropdown) {
                notificationDropdown.classList.remove('show');
            }
        });
    }

    // Logout menu item
    const logoutMenuItem = document.getElementById('logoutMenuItem');
    if (logoutMenuItem) {
        logoutMenuItem.addEventListener('click', function (e) {
            e.preventDefault();
            Swal.fire({
                title: window.i18n ? window.i18n.get('confirm_logout') : 'Are you sure you want to logout?',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Yes, logout!'
            }).then((result) => {
                if (result.isConfirmed) {
                    sessionStorage.removeItem('currentUser');
                    window.location.href = '../../index.html';
                }
            });
            if (userMenuDropdown) userMenuDropdown.classList.remove('show');
        });
    }

    // Toggle notification dropdown
    const notificationBtn = document.getElementById('notificationBtn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            const dropdown = document.getElementById('notificationDropdown');
            if (dropdown) dropdown.classList.toggle('show');

            // Close user menu if open
            if (userMenuDropdown) {
                userMenuDropdown.classList.remove('show');
            }
        });
    }

    // Close dropdowns when clicking outside
    document.addEventListener('click', function (e) {
        const notificationDropdown = document.getElementById('notificationDropdown');
        if (notificationDropdown && !notificationDropdown.contains(e.target) && notificationBtn && !notificationBtn.contains(e.target)) {
            notificationDropdown.classList.remove('show');
        }

        if (userMenuDropdown && !userMenuDropdown.contains(e.target) && userMenuBtn && !userMenuBtn.contains(e.target)) {
            userMenuDropdown.classList.remove('show');
        }
    });

    // Notification functions
    async function loadNotifications() {
        const badge = document.querySelector('.notification-badge');
        const dropdown = document.getElementById('notificationDropdown');

        if (!badge || !dropdown) return;

        try {
            // Get current user and tasks
            const currentUser = checkAuth();
            if (!currentUser) return;

            // Admin Notifications - Show Recent Comments from Database
            if (currentUser.role === 'admin') {
                const tasks = await getTasks();
                const allComments = [];

                // Fetch comments from database for each task
                if (tasks && Array.isArray(tasks)) {
                    for (const task of tasks) {
                        try {
                            const response = await apiGetTaskComments(task.id);
                            if (response.success && response.data && Array.isArray(response.data)) {
                                response.data.forEach(comment => {
                                    // Only show comments from other users (not admin's own comments)
                                    if (comment.user && comment.user_id != currentUser.id) {
                                        allComments.push({
                                            taskId: task.id,
                                            taskTitle: task.title,
                                            userName: comment.user.name || 'Unknown',
                                            commentText: comment.comment,
                                            createdAt: new Date(comment.created_at)
                                        });
                                    }
                                });
                            }
                        } catch (e) {
                            console.error(`Error fetching comments for task ${task.id}:`, e);
                        }
                    }
                }

                // Sort by newest first
                allComments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

                // Update badge
                if (allComments.length > 0) {
                    badge.style.display = 'flex';
                    badge.textContent = allComments.length;
                } else {
                    badge.style.display = 'none';
                }

                // Build dropdown HTML
                let html = `
                    <div class="notification-header">
                        <h3>Notifikasi</h3>
                    </div>
                    <div class="notification-list">
                `;

                if (allComments.length === 0) {
                    html += `
                        <div class="empty-state" style="padding: 20px; text-align: center; color: #6b7280;">
                            <p>Tidak ada notifikasi baru</p>
                        </div>
                    `;
                } else {
                    allComments.forEach(notif => {
                        // Calculate time ago
                        const now = new Date();
                        const commentDate = new Date(notif.createdAt);
                        const diffMs = now - commentDate;
                        const diffMins = Math.floor(diffMs / 60000);

                        let timeAgo = '';
                        if (diffMins < 1) timeAgo = 'Baru saja';
                        else if (diffMins < 60) timeAgo = `${diffMins} menit lalu`;
                        else if (diffMins < 1440) timeAgo = `${Math.floor(diffMins / 60)} jam lalu`;
                        else timeAgo = `${Math.floor(diffMins / 1440)} hari lalu`;

                        html += `
                            <div class="notification-item" onclick="window.location.href='task-detail.html?id=${notif.taskId}'" 
                                 style="padding: 12px; border-bottom: 1px solid #f3f4f6; cursor: pointer; transition: background 0.2s;">
                                <div style="font-weight: 600; font-size: 0.9rem; margin-bottom: 4px;">
                                    💬 ${notif.userName}
                                    <span style="font-weight: 400; color: #6b7280; font-size: 0.8rem;">di ${notif.taskTitle}</span>
                                </div>
                                <div style="font-size: 0.85rem; color: #374151; margin-bottom: 4px; 
                                            display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                                    "${notif.commentText}"
                                </div>
                                <div style="font-size: 0.75rem; color: #9ca3af;">
                                    ${timeAgo}
                                </div>
                            </div>
                        `;
                    });
                }

                html += `</div>`;
                dropdown.innerHTML = html;
                return;
            }

            // 1. Fetch Assigned Tasks (All active tasks)
            const tasks = await getTasks();
            const now = new Date();
            const oneDayFromNow = new Date(now.getTime() + (24 * 60 * 60 * 1000));
            now.setHours(0, 0, 0, 0);
            oneDayFromNow.setHours(23, 59, 59, 999);

            const myTasks = tasks.filter(task => {
                const isAssigned = (typeof task.assignedTo === 'object' && task.assignedTo.id === currentUser.id) ||
                    (task.assignedTo === currentUser.id) ||
                    (task.assignedTo === currentUser.username) ||
                    (task.assignedTo === 'developer' && currentUser.role === 'developer');

                if (!isAssigned) return false;
                if (task.status === 'done' || task.status === 'completed') return false;
                return true;
            });

            // 2. Fetch Pending Invites
            let pendingInvites = [];
            try {
                const wsResponse = await apiGetWorkspaces();
                if (wsResponse.success) {
                    pendingInvites = wsResponse.data.filter(ws => {
                        const myMembership = ws.members.find(m => m.id === currentUser.id);
                        return myMembership && myMembership.pivot && myMembership.pivot.status === 'pending';
                    });
                }
            } catch (e) {
                console.error('Error fetching invites:', e);
            }

            // Update Badge
            const totalNotifs = myTasks.length + pendingInvites.length;
            if (totalNotifs > 0) {
                badge.style.display = 'flex';
                badge.textContent = totalNotifs;
            } else {
                badge.style.display = 'none';
            }

            // Update Dropdown Content
            let notificationHTML = `
                <div class="notification-header">
                    <h3>Notifikasi</h3>
                </div>
                <div class="notification-list">
            `;

            if (totalNotifs === 0) {
                notificationHTML += `
                    <div class="empty-state" style="padding: 20px; text-align: center; color: #6b7280;">
                        <p>Tidak ada notifikasi baru</p>
                    </div>
                `;
            } else {
                // Render Invites First
                pendingInvites.forEach(ws => {
                    notificationHTML += `
                        <div class="notification-item invite-item" style="padding: 12px; border-bottom: 1px solid #f3f4f6; background: #fef3c7;">
                            <div style="font-weight: 600; font-size: 0.9rem; margin-bottom: 4px; color: #92400e;">
                                📩 Undangan Workspace
                            </div>
                            <div style="font-size: 0.85rem; margin-bottom: 8px;">
                                Anda diundang ke workspace <strong>${ws.name}</strong>
                            </div>
                            <div style="display: flex; gap: 8px;">
                                <button onclick="window.acceptInvite(${ws.id})" style="padding: 4px 12px; background: #10b981; color: white; border: none; border-radius: 4px; font-size: 0.8rem; cursor: pointer;">Terima</button>
                                <button onclick="window.declineInvite(${ws.id})" style="padding: 4px 12px; background: #ef4444; color: white; border: none; border-radius: 4px; font-size: 0.8rem; cursor: pointer;">Tolak</button>
                            </div>
                        </div>
                    `;
                });

                // Render Tasks (Sorted: Urgent first, then by date)
                myTasks.sort((a, b) => {
                    const dateA = new Date(a.deadline || '9999-12-31');
                    const dateB = new Date(b.deadline || '9999-12-31');
                    return dateA - dateB;
                });

                myTasks.forEach(task => {
                    let timeText = '';
                    let alertClass = '';
                    let icon = '📝'; // Default icon for assignment

                    if (task.deadline) {
                        const deadline = new Date(task.deadline);
                        const diffTime = deadline - now;
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                        if (diffDays < 0) {
                            timeText = `Terlambat ${Math.abs(diffDays)} hari`;
                            alertClass = 'color: #ef4444; font-weight: 600;'; // Red
                            icon = '🚨';
                        } else if (diffDays === 0) {
                            timeText = 'Tenggat waktu hari ini!';
                            alertClass = 'color: #f59e0b; font-weight: 600;'; // Orange
                            icon = '⏰';
                        } else if (diffDays <= 2) {
                            timeText = 'Segera berakhir';
                            alertClass = 'color: #3b82f6;'; // Blue
                            icon = '⏳';
                        } else {
                            timeText = `Deadline: ${formatDate(task.deadline)}`;
                            alertClass = 'color: #6b7280;'; // Gray
                        }
                    } else {
                        timeText = 'Tugas baru ditugaskan';
                        alertClass = 'color: #10b981;'; // Green
                    }

                    notificationHTML += `
                        <div class="notification-item" onclick="window.location.href='task-detail.html?id=${task.id}'" style="padding: 12px; border-bottom: 1px solid #f3f4f6; cursor: pointer; transition: background 0.2s;">
                            <div style="font-weight: 600; font-size: 0.9rem; margin-bottom: 4px;">
                                ${icon} ${task.title}
                            </div>
                            <div style="font-size: 0.8rem; ${alertClass}">
                                ${timeText}
                            </div>
                        </div>
                    `;
                });
            }

            notificationHTML += `
                </div>
                <div class="notification-footer">
                    <a href="#">Lihat semua notifikasi</a>
                </div>
            `;

            dropdown.innerHTML = notificationHTML;

            // Re-attach event listener for mark all read
            const markAllReadBtn = document.getElementById('markAllReadBtn');
            if (markAllReadBtn) {
                markAllReadBtn.addEventListener('click', function (e) {
                    e.stopPropagation();
                    markAllNotificationsAsRead();
                });
            }

        } catch (error) {
            console.error('Error loading notifications:', error);
            if (dropdown) {
                dropdown.innerHTML = `
                    <div class="notification-list">
                        <div class="error-state" style="padding: 20px; text-align: center; color: #ef4444;">
                            <p>Gagal memuat notifikasi</p>
                        </div>
                    </div>
                `;
            }
        }
    }

    function markAllNotificationsAsRead() {
        // TODO: Implement mark all as read
        console.log('Marking all notifications as read...');
    }

    // Initialize notifications
    loadNotifications();

    // Mark all as read button
    const markAllReadBtn = document.querySelector('.notification-header button');
    if (markAllReadBtn) {
        markAllReadBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            markAllNotificationsAsRead();
        });
    }

    // Refresh notifications periodically
    setInterval(loadNotifications, 30000);
});

// Initialize Flatpickr
function initDatePicker() {
    if (typeof flatpickr !== 'undefined') {
        flatpickr("input[type=date]", {
            dateFormat: "Y-m-d",
            altInput: true,
            altFormat: "F j, Y",
            allowInput: true
        });
    }
}

// Call on load
document.addEventListener('DOMContentLoaded', function () {
    initDatePicker();
});

// Global Invitation Handlers (outside DOMContentLoaded to be accessible onclick)
window.acceptInvite = async (wsId) => {
    try {
        const response = await apiAcceptWorkspaceInvite(wsId);
        if (response.success) {
            Swal.fire({
                icon: 'success',
                title: 'Berhasil!',
                text: 'Anda telah bergabung dengan workspace',
                timer: 1500,
                showConfirmButton: false
            });
            // Reload page if needed to show new data
            setTimeout(() => location.reload(), 1500);
        } else {
            Swal.fire('Gagal', response.message, 'error');
        }
    } catch (e) {
        console.error(e);
        Swal.fire('Error', 'Gagal menerima undangan', 'error');
    }
};

window.declineInvite = async (wsId) => {
    try {
        const response = await apiDeclineWorkspaceInvite(wsId);
        if (response.success) {
            Swal.fire('Info', 'Undangan ditolak', 'info');
            // Reload page if needed
            setTimeout(() => location.reload(), 1500);
        } else {
            Swal.fire('Gagal', response.message, 'error');
        }
    } catch (e) {
        console.error(e);
        Swal.fire('Error', 'Gagal menolak undangan', 'error');
    }
};
