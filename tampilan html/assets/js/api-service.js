// API Service Layer - Semua fungsi untuk komunikasi dengan backend

// ===== AUTHENTICATION API =====

async function apiLogin(username, password, role) {
    return await apiRequest('/auth/login', {
        method: 'POST',
        body: { username, password, role },
        requiresAuth: false
    });
}

async function apiLogout() {
    return await apiRequest('/auth/logout', {
        method: 'POST'
    });
}

async function apiGetCurrentUser() {
    return await apiRequest('/auth/me', {
        method: 'GET'
    });
}

async function apiGetUsers() {
    return await apiRequest('/auth/users', {
        method: 'GET',
        requiresAuth: false
    });
}

// ===== WORKSPACE API =====

async function apiGetWorkspaces() {
    return await apiRequest('/workspaces', {
        method: 'GET',
        requiresAuth: false // Sementara tidak perlu auth
    });
}

async function apiGetWorkspace(id) {
    return await apiRequest(`/workspaces/${id}`, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiCreateWorkspace(workspaceData) {
    return await apiRequest('/workspaces', {
        method: 'POST',
        body: workspaceData,
        requiresAuth: false
    });
}

async function apiUpdateWorkspace(id, workspaceData) {
    return await apiRequest(`/workspaces/${id}`, {
        method: 'PUT',
        body: workspaceData,
        requiresAuth: false
    });
}

async function apiDeleteWorkspace(id) {
    return await apiRequest(`/workspaces/${id}`, {
        method: 'DELETE',
        requiresAuth: false
    });
}

async function apiAddWorkspaceMember(workspaceId, userId, role = 'member') {
    return await apiRequest(`/workspaces/${workspaceId}/members`, {
        method: 'POST',
        body: { user_id: userId, role },
        requiresAuth: false
    });
}

async function apiRemoveWorkspaceMember(workspaceId, userId) {
    return await apiRequest(`/workspaces/${workspaceId}/members/${userId}`, {
        method: 'DELETE',
        requiresAuth: false
    });
}

async function apiAcceptWorkspaceInvite(workspaceId) {
    return await apiRequest(`/workspaces/${workspaceId}/accept-invite`, {
        method: 'POST',
        requiresAuth: false
    });
}

async function apiDeclineWorkspaceInvite(workspaceId) {
    return await apiRequest(`/workspaces/${workspaceId}/decline-invite`, {
        method: 'POST',
        requiresAuth: false
    });
}

// ===== TASK API =====

async function apiGetTasks(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const endpoint = queryParams ? `/tasks?${queryParams}` : '/tasks';

    return await apiRequest(endpoint, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiGetTask(id) {
    return await apiRequest(`/tasks/${id}`, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiCreateTask(taskData) {
    return await apiRequest('/tasks', {
        method: 'POST',
        body: taskData,
        requiresAuth: false
    });
}

async function apiUpdateTask(id, taskData) {
    return await apiRequest(`/tasks/${id}`, {
        method: 'PUT',
        body: taskData,
        requiresAuth: false
    });
}

async function apiDeleteTask(id) {
    return await apiRequest(`/tasks/${id}`, {
        method: 'DELETE',
        requiresAuth: false
    });
}

// ===== PRIORITY API =====

async function apiGetPriorities() {
    return await apiRequest('/priorities', {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiAddPriority(taskId) {
    return await apiRequest('/priorities', {
        method: 'POST',
        body: { task_id: taskId },
        requiresAuth: false
    });
}

async function apiUpdatePriority(id, order) {
    return await apiRequest(`/priorities/${id}`, {
        method: 'PUT',
        body: { order },
        requiresAuth: false
    });
}

async function apiDeletePriority(id) {
    return await apiRequest(`/priorities/${id}`, {
        method: 'DELETE',
        requiresAuth: false
    });
}

async function apiReorderPriorities(priorities) {
    return await apiRequest('/priorities/reorder', {
        method: 'POST',
        body: { priorities },
        requiresAuth: false
    });
}

// ===== ATTACHMENT API =====

async function apiGetTaskAttachments(taskId) {
    return await apiRequest(`/tasks/${taskId}/attachments`, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiUploadTaskAttachment(formData) {
    // Use fetch directly for FormData (don't use apiRequest which adds JSON headers)
    const token = sessionStorage.getItem('token');
    const taskId = formData.get('task_id');

    if (!taskId) {
        throw new Error('task_id is required');
    }

    try {
        const response = await fetch(`${API_CONFIG.baseURL}/tasks/${taskId}/attachments`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData // FormData handles its own Content-Type
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Upload failed');
        }

        return data;
    } catch (error) {
        console.error('Upload attachment error:', error);
        throw error;
    }
}

async function apiUploadAttachment(taskId, formData) {
    // Special handling for file upload
    const token = sessionStorage.getItem('authToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

    const response = await fetch(`${API_CONFIG.baseURL}/tasks/${taskId}/attachments`, {
        method: 'POST',
        headers: headers,
        body: formData // FormData tidak perlu Content-Type header
    });

    return await response.json();
}

async function apiGetAttachment(id) {
    return await apiRequest(`/attachments/${id}`, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiDownloadAttachment(id) {
    const token = sessionStorage.getItem('authToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

    const response = await fetch(`${API_CONFIG.baseURL}/attachments/${id}/download`, {
        method: 'GET',
        headers: headers
    });

    return response.blob();
}

async function apiDeleteAttachment(id) {
    return await apiRequest(`/attachments/${id}`, {
        method: 'DELETE',
        requiresAuth: false
    });
}

// ===== BUG API =====

async function apiGetBugs(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const endpoint = queryParams ? `/bugs?${queryParams}` : '/bugs';

    return await apiRequest(endpoint, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiGetBug(id) {
    return await apiRequest(`/bugs/${id}`, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiCreateBug(bugData) {
    return await apiRequest('/bugs', {
        method: 'POST',
        body: bugData,
        requiresAuth: false
    });
}

async function apiUpdateBug(id, bugData) {
    return await apiRequest(`/bugs/${id}`, {
        method: 'PUT',
        body: bugData,
        requiresAuth: false
    });
}

async function apiDeleteBug(id) {
    return await apiRequest(`/bugs/${id}`, {
        method: 'DELETE',
        requiresAuth: false
    });
}

// ===== ACTIVITY API =====

async function apiGetActivities(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const endpoint = queryParams ? `/activities?${queryParams}` : '/activities';

    return await apiRequest(endpoint, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiGetActivity(id) {
    return await apiRequest(`/activities/${id}`, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiCreateActivity(activityData) {
    return await apiRequest('/activities', {
        method: 'POST',
        body: activityData,
        requiresAuth: false
    });
}

// ===== REMINDER API =====

async function apiGetReminders(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const endpoint = queryParams ? `/reminders?${queryParams}` : '/reminders';

    return await apiRequest(endpoint, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiGetReminder(id) {
    return await apiRequest(`/reminders/${id}`, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiCreateReminder(reminderData) {
    return await apiRequest('/reminders', {
        method: 'POST',
        body: reminderData,
        requiresAuth: false
    });
}

async function apiUpdateReminder(id, reminderData) {
    return await apiRequest(`/reminders/${id}`, {
        method: 'PUT',
        body: reminderData,
        requiresAuth: false
    });
}

async function apiDeleteReminder(id) {
    return await apiRequest(`/reminders/${id}`, {
        method: 'DELETE',
        requiresAuth: false
    });
}

// ===== TASK ATTACHMENT API =====

async function apiGetTaskAttachments(taskId) {
    return await apiRequest(`/tasks/${taskId}/attachments`, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiUploadAttachment(taskId, formData) {
    // For file uploads, we need to use FormData and not set Content-Type header
    const url = `${API_CONFIG.baseURL}/tasks/${taskId}/attachments`;

    try {
        const response = await fetch(url, {
            method: 'POST',
            body: formData // FormData handles Content-Type automatically
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || `HTTP error! status: ${response.status}`);
        }

        return data;
    } catch (error) {
        console.error('Upload Error:', error);
        throw error;
    }
}

async function apiGetAttachment(id) {
    return await apiRequest(`/attachments/${id}`, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiDownloadAttachment(id) {
    const url = `${API_CONFIG.baseURL}/attachments/${id}/download`;
    window.open(url, '_blank');
}

async function apiDeleteAttachment(id) {
    return await apiRequest(`/attachments/${id}`, {
        method: 'DELETE',
        requiresAuth: false
    });
}

// ===== TASK COMMENT API =====

async function apiGetTaskComments(taskId) {
    return await apiRequest(`/tasks/${taskId}/comments`, {
        method: 'GET',
        requiresAuth: false
    });
}

async function apiCreateComment(taskId, commentData) {
    return await apiRequest(`/tasks/${taskId}/comments`, {
        method: 'POST',
        body: commentData,
        requiresAuth: false
    });
}

async function apiDeleteComment(id) {
    return await apiRequest(`/comments/${id}`, {
        method: 'DELETE',
        requiresAuth: false
    });
}

// ===== USER API =====

async function apiGetUsers() {
    return await apiRequest('/auth/users', {
        method: 'GET',
        requiresAuth: false
    });
}

// Export semua fungsi ke window object agar bisa diakses global
window.apiLogin = apiLogin;
window.apiLogout = apiLogout;
window.apiGetCurrentUser = apiGetCurrentUser;
window.apiGetWorkspaces = apiGetWorkspaces;
window.apiGetWorkspace = apiGetWorkspace;
window.apiCreateWorkspace = apiCreateWorkspace;
window.apiUpdateWorkspace = apiUpdateWorkspace;
window.apiDeleteWorkspace = apiDeleteWorkspace;
window.apiGetTasks = apiGetTasks;
window.apiGetTask = apiGetTask;
window.apiCreateTask = apiCreateTask;
window.apiUpdateTask = apiUpdateTask;
window.apiDeleteTask = apiDeleteTask;
window.apiGetPriorities = apiGetPriorities;
window.apiAddPriority = apiAddPriority;
window.apiUpdatePriority = apiUpdatePriority;
window.apiDeletePriority = apiDeletePriority;
window.apiReorderPriorities = apiReorderPriorities;
window.apiGetTaskAttachments = apiGetTaskAttachments;
window.apiUploadAttachment = apiUploadAttachment;
window.apiGetAttachment = apiGetAttachment;
window.apiDownloadAttachment = apiDownloadAttachment;
window.apiDeleteAttachment = apiDeleteAttachment;
window.apiGetBugs = apiGetBugs;
window.apiGetBug = apiGetBug;
window.apiCreateBug = apiCreateBug;
window.apiUpdateBug = apiUpdateBug;
window.apiDeleteBug = apiDeleteBug;
window.apiGetActivities = apiGetActivities;
window.apiGetActivity = apiGetActivity;
window.apiCreateActivity = apiCreateActivity;
window.apiGetReminders = apiGetReminders;
window.apiGetReminder = apiGetReminder;
window.apiCreateReminder = apiCreateReminder;
window.apiUpdateReminder = apiUpdateReminder;
window.apiDeleteReminder = apiDeleteReminder;
window.apiGetTaskComments = apiGetTaskComments;
window.apiCreateComment = apiCreateComment;
window.apiDeleteComment = apiDeleteComment;
window.apiGetUsers = apiGetUsers;

// ==================== User Preferences API ====================

async function apiGetUserPreferences() {
    return await apiRequest('/user/preferences', {
        method: 'GET',
        requiresAuth: true
    });
}

async function apiUpdateUserPreferences(preferences) {
    return await apiRequest('/user/preferences', {
        method: 'PUT',
        requiresAuth: true,
        body: JSON.stringify(preferences)
    });
}

// ==================== User Sessions API ====================

async function apiGetUserSessions() {
    return await apiRequest('/user/sessions', {
        method: 'GET',
        requiresAuth: true
    });
}

async function apiRevokeSession(sessionId) {
    return await apiRequest(`/user/sessions/${sessionId}`, {
        method: 'DELETE',
        requiresAuth: true
    });
}

// Export new functions
window.apiGetUserPreferences = apiGetUserPreferences;
window.apiUpdateUserPreferences = apiUpdateUserPreferences;
window.apiGetUserSessions = apiGetUserSessions;
window.apiRevokeSession = apiRevokeSession;
