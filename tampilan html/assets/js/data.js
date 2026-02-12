// Data Layer - Wrapper functions for API calls
// This file provides backward compatibility for existing code

// ===== WORKSPACE/PROJECT FUNCTIONS =====

async function getProjects() {
    try {
        const response = await apiGetWorkspaces();
        if (response.success && response.data) {
            // Map workspace data to match frontend expectations
            return response.data.map(workspace => ({
                id: workspace.id,
                name: workspace.name,
                description: workspace.description || '',
                status: workspace.status,
                progress: workspace.progress || 0,
                logo: workspace.logo || '',
                slug: workspace.slug,
                created_by: workspace.created_by,
                created_at: workspace.created_at,
                updated_at: workspace.updated_at
            }));
        }
        return [];
    } catch (error) {
        console.error('Error fetching projects:', error);
        return [];
    }
}

async function getProjectById(id) {
    try {
        const response = await apiGetWorkspace(id);
        if (response.success && response.data) {
            const workspace = response.data;
            return {
                id: workspace.id,
                name: workspace.name,
                description: workspace.description || '',
                status: workspace.status,
                progress: workspace.progress || 0,
                logo: workspace.logo || '',
                slug: workspace.slug,
                created_by: workspace.created_by,
                created_at: workspace.created_at,
                updated_at: workspace.updated_at
            };
        }
        return null;
    } catch (error) {
        console.error('Error fetching project:', error);
        return null;
    }
}

// ===== STATUS CONVERSION FUNCTIONS =====

function convertStatusToBackend(frontendStatus) {
    const statusMap = {
        'todo': 'to_do',
        'to_do': 'to_do',
        'in_progress': 'in_progress',
        'inprogress': 'in_progress',
        'completed': 'completed',
        'done': 'completed'
    };
    return statusMap[frontendStatus] || 'to_do';
}

function convertStatusToFrontend(backendStatus) {
    const statusMap = {
        'to_do': 'todo',
        'in_progress': 'in_progress',
        'completed': 'completed'
    };
    return statusMap[backendStatus] || backendStatus;
}

// ===== TASK FUNCTIONS =====

async function getTasks() {
    try {
        const response = await apiGetTasks();
        if (response.success && response.data) {
            // Map task data to match frontend expectations
            return response.data.map(task => ({
                id: task.id,
                projectId: task.workspace_id, // Map workspace_id to projectId
                title: task.title,
                description: task.description || '',
                priority: task.priority || 'medium',
                status: task.status || 'todo',
                assignedTo: task.assigned_to || '',
                deadline: task.due_date, // Map due_date to deadline
                created_at: task.created_at,
                updated_at: task.updated_at
            }));
        }
        return [];
    } catch (error) {
        console.error('Error fetching tasks:', error);
        return [];
    }
}

async function getTaskById(id) {
    try {
        const response = await apiGetTask(id);
        if (response.success && response.data) {
            const task = response.data;
            return {
                id: task.id,
                projectId: task.workspace_id,
                title: task.title,
                description: task.description || '',
                priority: task.priority || 'medium',
                status: task.status || 'todo',
                assignedTo: task.assigned_to || '',
                deadline: task.due_date,
                created_at: task.created_at,
                updated_at: task.updated_at
            };
        }
        return null;
    } catch (error) {
        console.error('Error fetching task:', error);
        return null;
    }
}

async function createTask(taskData) {
    try {
        console.log('=== CREATE TASK DEBUG ===');
        console.log('Input taskData:', taskData);

        // Map frontend field names to backend field names
        const backendData = {
            workspace_id: taskData.projectId,
            title: taskData.title,
            description: taskData.description || '',
            priority: taskData.priority || 'medium',
            status: convertStatusToBackend(taskData.status || 'todo'),
            assigned_to: taskData.assignedTo || null,
            due_date: taskData.deadline,
            created_by: 1 // Default to admin user for now
        };

        console.log('Backend data to send:', backendData);

        const response = await apiCreateTask(backendData);
        console.log('API Response:', response);

        if (response.success) {
            console.log('Task created successfully!', response.data);
            return response.data;
        }
        throw new Error(response.message || 'Failed to create task');
    } catch (error) {
        console.error('=== CREATE TASK ERROR ===');
        console.error('Error details:', error);
        console.error('Error message:', error.message);
        throw error;
    }
}

async function updateTask(id, taskData) {
    try {
        // Map frontend field names to backend field names
        const backendData = {
            workspace_id: taskData.projectId,
            title: taskData.title,
            description: taskData.description || '',
            priority: taskData.priority || 'medium',
            status: convertStatusToBackend(taskData.status || 'todo'),
            assigned_to: taskData.assignedTo || null,
            due_date: taskData.deadline
        };

        const response = await apiUpdateTask(id, backendData);
        if (response.success) {
            return response.data;
        }
        throw new Error(response.message || 'Failed to update task');
    } catch (error) {
        console.error('Error updating task:', error);
        throw error;
    }
}

async function deleteTaskById(id) {
    try {
        const response = await apiDeleteTask(id);
        if (response.success) {
            return true;
        }
        throw new Error(response.message || 'Failed to delete task');
    } catch (error) {
        console.error('Error deleting task:', error);
        throw error;
    }
}

// ===== UTILITY FUNCTIONS =====

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
        return 'Today';
    } else if (diffDays === 1) {
        return 'Yesterday';
    } else if (diffDays < 7) {
        return `${diffDays} days ago`;
    } else {
        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    }
}

// Export functions to window object
window.getProjects = getProjects;
window.getProjectById = getProjectById;
window.getTasks = getTasks;
window.getTaskById = getTaskById;
window.createTask = createTask;
window.updateTask = updateTask;
window.deleteTaskById = deleteTaskById;
window.formatDate = formatDate;
