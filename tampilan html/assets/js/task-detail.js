// Task Detail Page JavaScript

// Note: Auth, Header, Theme, and Notifications are handled by main.js

// Global variable for current user (needed by upload and comment functions)
let currentUser = null;

// Get task ID from URL
function getTaskIdFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return parseInt(urlParams.get('id'));
}

// Initialize role-based UI
let usersMap = {}; // Store users for lookup

// Fetch users
async function fetchUsers() {
    try {
        const response = await apiGetUsers();
        if (response.success) {
            response.data.forEach(user => {
                usersMap[user.id] = user;
            });
        }
    } catch (error) {
        console.error('Error fetching users:', error);
    }
}

// Initialize role-based UI
function initializeRoleBasedUI(currentUser) {
    const isAdmin = currentUser && currentUser.role === 'admin';

    // Show/hide admin-only sections
    const yourFileSection = document.getElementById('yourFileSection');
    const submittedSection = document.getElementById('submittedSection');

    if (isAdmin) {
        // PER USER REQUEST: Hide "Submit Your Work" section for admins (it's for developers)
        if (yourFileSection) yourFileSection.style.display = 'none';

        if (submittedSection) submittedSection.style.display = 'block';

        // Initialize file upload handlers
        initializeFileUpload();

        // Move Task Attachments section below Submitted section for Admins
        const taskAttachmentsSection = document.querySelector('.task-attachments-section');
        if (taskAttachmentsSection && submittedSection) {
            submittedSection.parentNode.insertBefore(taskAttachmentsSection, submittedSection.nextSibling);
        }
    } else {
        // For developers, show file upload section (to submit work) but hide confirmed/submitted section if it's meant for admin review only
        // Re-reading requirements: "developer hanya bisa mengumpulkan tugas saja" -> Developers need to upload files.
        // So 'yourFileSection' (Submit Your Work) should be visible.

        if (currentUser && currentUser.role === 'developer') {
            if (yourFileSection) yourFileSection.style.display = 'block';
            initializeFileUpload();
        } else {
            if (yourFileSection) yourFileSection.style.display = 'none';
        }

        // Hide submitted section for non-admins
        if (submittedSection) submittedSection.style.display = 'none';

        // Hide Task Attachments section for non-admins (per user request)
        const taskAttachmentsSection = document.querySelector('.task-attachments-section');
        if (taskAttachmentsSection) taskAttachmentsSection.style.display = 'none';
    }
}

// Initialize file upload functionality
function initializeFileUpload() {
    const addFileCircleBtn = document.getElementById('addFileCircleBtn');
    const fileInput = document.getElementById('fileInput');

    if (addFileCircleBtn && fileInput) {
        addFileCircleBtn.addEventListener('click', () => {
            fileInput.click();
        });

        fileInput.addEventListener('change', handleFileUpload);
    }

    // Submit button handler (Mark as Done)
    const taskSubmitBtn = document.getElementById('taskSubmitBtn'); // Check if exists in HTML, if not create dynamic

    // Create Mark as Done button dynamically if not exists
    if (!document.getElementById('markAsDoneBtn') && document.getElementById('yourFileSection')) {
        const yourFileSection = document.getElementById('yourFileSection');
        const btnContainer = document.createElement('div');
        btnContainer.className = 'form-actions';
        btnContainer.style.marginTop = '1rem';
        btnContainer.style.textAlign = 'right';

        btnContainer.innerHTML = `
            <button id="markAsDoneBtn" class="btn btn-primary" style="background-color: #10b981; border-color: #10b981;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 8px;">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                Mark as Done
            </button>
        `;
        yourFileSection.appendChild(btnContainer);
    }

    const markAsDoneBtn = document.getElementById('markAsDoneBtn');
    if (markAsDoneBtn) {
        markAsDoneBtn.addEventListener('click', handleMarkAsDone);
    }
}

// Handle Mark as Done
async function handleMarkAsDone() {
    const taskId = getTaskIdFromURL();
    if (!taskId) return;

    const confirmed = await Swal.fire({
        title: 'Submit Task?',
        text: 'Are you sure you want to mark this task as done? This will notify the admin.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, Submit it!'
    });

    if (confirmed.isConfirmed) {
        try {
            // Update task status to completed (backend expects 'completed')
            const response = await apiUpdateTask(taskId, { status: 'completed' });

            if (response.success) {
                Swal.fire('Submitted!', 'Great job! Task has been marked as done.', 'success')
                    .then(() => {
                        // Refresh page or update UI
                        window.location.reload();
                    });
            } else {
                console.error('Submit failed:', response);
                throw new Error(response.message || 'Failed to update task');
            }
        } catch (error) {
            console.error('Error submitting task:', error);
            Swal.fire('Error', `Failed to submit task: ${error.message}`, 'error');
        }
    }
}

// Handle file upload
let uploadedFiles = [];

async function handleFileUpload(event) {
    const files = Array.from(event.target.files);
    const uploadedFilesGrid = document.getElementById('uploadedFilesGrid');

    if (!uploadedFilesGrid) return;

    const taskId = getTaskIdFromURL();
    if (!taskId) {
        Swal.fire('Error', 'Task ID not found', 'error');
        return;
    }

    // Upload each file to backend
    for (const file of files) {
        try {
            // Create FormData for file upload
            const formData = new FormData();
            formData.append('file', file);
            formData.append('uploaded_by', currentUser.id);

            // Show loading
            Swal.fire({
                title: 'Uploading...',
                text: `Uploading ${file.name}`,
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            // Upload to backend
            const response = await apiUploadAttachment(taskId, formData);

            if (response.success) {
                // Create file card with backend data
                const fileCard = createUploadedFileCard(response.data);
                uploadedFilesGrid.appendChild(fileCard);

                Swal.close();
            }
        } catch (error) {
            console.error('Upload error:', error);
            Swal.fire('Error', `Failed to upload ${file.name}: ${error.message}`, 'error');
        }
    }

    // Reset file input
    event.target.value = '';
}

// Create uploaded file card
function createUploadedFileCard(attachment) {
    const card = document.createElement('div');
    card.className = 'uploaded-file-card';
    card.dataset.fileId = attachment.id;

    const fileExtension = attachment.file_name.split('.').pop().toUpperCase();

    // Get uploader name
    // Ensure we handle both string and number types for ID lookups
    const uploader = usersMap[attachment.uploaded_by] || usersMap[parseInt(attachment.uploaded_by)];
    const uploaderName = uploader ? (uploader.name || uploader.username) : 'Unknown';

    // Show uploader info only for admins
    const uploaderInfo = (currentUser && currentUser.role === 'admin')
        ? `<div class="file-uploader" style="font-size: 0.7rem; color: #6b7280; margin-top: 4px; display: flex; align-items: center; width: 100%;">
             <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right:4px;">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
             </svg>
             <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 120px;">${uploaderName}</span>
           </div>`
        : '';

    // Create preview based on file type
    let previewContent = '';
    if (attachment.file_type && attachment.file_type.startsWith('image/')) {
        // For images, show preview
        const imageUrl = `http://localhost:8000/storage/${attachment.file_path}`;
        previewContent = `<img src="${imageUrl}" alt="Preview" style="width: 100%; height: 100%; object-fit: cover;">`;
    } else {
        previewContent = `
        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2">
            <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
            <polyline points="13 2 13 9 20 9"/>
        </svg>
    `;
    }

    card.innerHTML = `
    <button class="delete-file-btn" title="Delete file">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
    </button>
    <div class="file-card-content">
        <div class="file-info-left" style="display: flex; flex-direction: column; justify-content: center; min-width: 0;">
            <div class="file-name" style="margin-bottom: 2px;">${attachment.file_name}</div>
            <div class="file-type" style="font-size: 0.75rem; color: #9ca3af;">${fileExtension}</div>
            ${uploaderInfo}
        </div>
    </div>
    <div class="file-preview-image">${previewContent}</div>
`;

    // Add delete handler
    const deleteBtn = card.querySelector('.delete-file-btn');
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteUploadedFile(attachment.id);
    });

    // Add click handler to download file
    card.addEventListener('click', () => {
        apiDownloadAttachment(attachment.id);
    });

    return card;
}

// Delete uploaded file
async function deleteUploadedFile(attachmentId) {
    const confirmed = await Swal.fire({
        title: 'Delete File?',
        text: 'Are you sure you want to delete this file?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, delete it!'
    });

    if (!confirmed.isConfirmed) return;

    try {
        const response = await apiDeleteAttachment(attachmentId);

        if (response.success) {
            // Remove from DOM
            const card = document.querySelector(`[data-file-id="${attachmentId}"]`);
            if (card) {
                card.remove();
            }

            Swal.fire('Deleted!', 'File has been deleted.', 'success');
        }
    } catch (error) {
        console.error('Delete error:', error);
        Swal.fire('Error', `Failed to delete file: ${error.message}`, 'error');
    }
}

// Handle task submit
function handleTaskSubmit() {
    if (uploadedFiles.length === 0) {
        alert(window.i18n.get('msg_upload_file_required'));
        return;
    }

    const submittedFilesGrid = document.getElementById('submittedFilesGrid');
    const uploadedFilesGrid = document.getElementById('uploadedFilesGrid');

    if (!submittedFilesGrid) return;

    // Move files to submitted section
    uploadedFiles.forEach(fileData => {
        const submittedCard = createSubmittedFileCard(fileData);
        submittedFilesGrid.appendChild(submittedCard);
    });

    // Clear uploaded files
    uploadedFiles = [];
    if (uploadedFilesGrid) uploadedFilesGrid.innerHTML = '';

    alert(window.i18n.get('msg_task_submitted'));
}

// Create submitted file card
function createSubmittedFileCard(fileData) {
    const card = document.createElement('div');
    card.className = 'submitted-file-card';

    const now = new Date();
    const timeAgo = '3 hours ago'; // Simplified for demo

    // Create preview
    let previewContent = '';
    if (fileData.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = card.querySelector('.submitted-file-preview img');
            if (img) img.src = e.target.result;
        };
        reader.readAsDataURL(fileData.file);
        previewContent = '<img src="" alt="Preview">';
    } else {
        previewContent = `
            <svg class="file-preview-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
                <polyline points="13 2 13 9 20 9"/>
            </svg>
        `;
    }

    card.innerHTML = `
        <div class="submitted-file-header">
            <div class="submitted-user-avatar">${currentUser.name.substring(0, 1)}</div>
            <div class="submitted-user-info">
                <div class="submitted-user-name">${currentUser.name}</div>
                <div class="submitted-time">${timeAgo}</div>
            </div>
        </div>
        <div class="submitted-file-preview">${previewContent}</div>
        <div class="submitted-file-name">${fileData.name}</div>
    `;

    return card;
}

// Load task details
async function loadTaskDetails() {
    // Double-check we're on the right page before proceeding
    const taskTitleElement = document.getElementById('taskTitle');

    // If task title doesn't exist, we're not on task-detail page
    if (!taskTitleElement) {
        console.log('Not on task-detail page, skipping loadTaskDetails');
        return;
    }

    // Get current user FIRST before any other operations
    currentUser = checkAuth(); // Assign to global variable
    if (!currentUser) {
        window.location.href = '../../index.html';
        return;
    }

    // Fetch users for lookup (needed for "Uploaded by" display)
    await fetchUsers();

    // Initialize role-based UI (pass currentUser as parameter)
    initializeRoleBasedUI(currentUser);

    const taskId = getTaskIdFromURL();

    if (!taskId) {
        alert(window.i18n.get('alert_task_id_not_found'));
        window.location.href = 'dashboard.html';
        return;
    }

    const tasks = await getTasks();
    const task = tasks.find(t => t.id === taskId);

    if (!task) {
        alert(window.i18n.get('alert_task_not_found'));
        window.location.href = 'dashboard.html';
        return;
    }

    // Update page title
    document.title = `${task.title} - Project Management System`;

    // Update task title
    const taskTitle = document.getElementById('taskTitle');
    if (taskTitle) {
        taskTitle.textContent = task.title;
    }

    // Update task description
    const taskDescription = document.getElementById('taskDescription');
    if (taskDescription) {
        if (task.description && task.description.trim()) {
            taskDescription.innerHTML = `<p>${task.description.replace(/\n/g, '<br>')}</p>`;
        } else {
            taskDescription.innerHTML = '<p style="color: #9ca3af; font-style: italic;">No description provided</p>';
        }
    }

    // Update task meta (author and date)
    const taskAuthor = document.getElementById('taskAuthor');
    const taskDate = document.getElementById('taskDate');
    if (taskAuthor) {
        // Use creator name from task data if available
        const creatorName = task.creator ? task.creator.name : 'Unknown';
        taskAuthor.textContent = creatorName;
    }
    if (taskDate) {
        taskDate.textContent = formatDate(task.deadline);
    }

    // Check task status for developer submission UI
    if (task.status === 'completed' || task.status === 'done') {
        const markAsDoneBtn = document.getElementById('markAsDoneBtn');
        if (markAsDoneBtn) {
            markAsDoneBtn.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 8px;">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
                Task Completed
            `;
            markAsDoneBtn.disabled = true;
            markAsDoneBtn.style.backgroundColor = '#10b981';
            markAsDoneBtn.style.opacity = '0.8';
            markAsDoneBtn.style.cursor = 'default';

            // Add "Edit Task" button if not exists
            if (!document.getElementById('editTaskBtn')) {
                const editBtn = document.createElement('button');
                editBtn.id = 'editTaskBtn';
                editBtn.className = 'btn';
                editBtn.style.backgroundColor = '#f59e0b';
                editBtn.style.color = 'white';
                editBtn.style.border = 'none';
                editBtn.style.padding = '0.5rem 1rem';
                editBtn.style.borderRadius = '0.375rem';
                editBtn.style.marginRight = '1rem';
                editBtn.style.cursor = 'pointer';
                editBtn.style.fontWeight = '500';
                editBtn.style.display = 'inline-flex';
                editBtn.style.alignItems = 'center';

                editBtn.innerHTML = `
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 6px;">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                    Ubah Tugas
                `;

                editBtn.addEventListener('click', async () => {
                    const confirmed = await Swal.fire({
                        title: 'Ubah Tugas?',
                        text: 'Status tugas akan kembali menjadi "In Progress" agar Anda bisa mengedit pengumpulan.',
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonColor: '#f59e0b',
                        cancelButtonColor: '#6b7280',
                        confirmButtonText: 'Ya, Ubah'
                    });

                    if (confirmed.isConfirmed) {
                        try {
                            const response = await apiUpdateTask(task.id, { status: 'in_progress' });
                            if (response.success) {
                                window.location.reload();
                            }
                        } catch (error) {
                            console.error('Error updating task:', error);
                        }
                    }
                });

                markAsDoneBtn.parentNode.insertBefore(editBtn, markAsDoneBtn);
            }
        }
    }


    // Display assigned developer if exists
    const taskAssignedDev = document.getElementById('taskAssignedDev');
    const assignedDevName = document.getElementById('assignedDevName');
    const assignedSeparator = document.getElementById('assignedSeparator');

    console.log('=== ASSIGNED DEVELOPER DEBUG ===');
    console.log('task.assignedTo:', task.assignedTo);
    console.log('taskAssignedDev element:', taskAssignedDev);
    console.log('assignedDevName element:', assignedDevName);

    if (task.assignedTo && taskAssignedDev && assignedDevName) {
        try {
            let assignedUser;

            // Check if assignedTo is an object (from backend relationship) or just an ID
            if (typeof task.assignedTo === 'object' && task.assignedTo.id) {
                // assignedTo is already a user object from backend
                assignedUser = task.assignedTo;
                console.log('✅ assignedTo is already a user object:', assignedUser);
            } else if (typeof task.assignedTo === 'number') {
                // assignedTo is just an ID, need to fetch user details
                console.log('Fetching user details for assignedTo ID:', task.assignedTo);
                const response = await apiRequest(`/auth/users`, { method: 'GET' });
                if (response.success && response.data) {
                    assignedUser = response.data.find(u => u.id === task.assignedTo);
                }
            }

            if (assignedUser) {
                assignedDevName.textContent = `Assigned to: ${assignedUser.name || assignedUser.username}`;
                taskAssignedDev.style.display = 'inline';
                if (assignedSeparator) assignedSeparator.style.display = 'inline';
                console.log('✅ Assigned developer displayed:', assignedUser.name || assignedUser.username);
            } else {
                console.log('❌ No user found');
            }
        } catch (error) {
            console.error('Failed to load assigned developer:', error);
        }
    } else {
        console.log('❌ Condition not met:');
        console.log('  - task.assignedTo exists?', !!task.assignedTo);
        console.log('  - taskAssignedDev exists?', !!taskAssignedDev);
        console.log('  - assignedDevName exists?', !!assignedDevName);
    }

    // Load task attachments (files from task creation) - display only
    await loadTaskAttachmentsDisplay(taskId);

    // Load attachments and comments
    await loadTaskAttachments(taskId);
    await loadComments(taskId);
}

// Load task attachments for display (read-only, from task creation)
async function loadTaskAttachmentsDisplay(taskId) {
    const attachmentsGrid = document.getElementById('taskAttachmentsGrid');
    if (!attachmentsGrid) return;

    try {
        const response = await apiGetTaskAttachments(taskId);

        if (response.success && response.data && response.data.length > 0) {
            attachmentsGrid.innerHTML = response.data.map(attachment => {
                const fileExtension = attachment.file_name.split('.').pop().toUpperCase();
                const isImage = attachment.file_type && attachment.file_type.startsWith('image/');
                const imageUrl = `http://localhost:8000/storage/${attachment.file_path}`;

                const uploader = usersMap[attachment.uploaded_by] || usersMap[parseInt(attachment.uploaded_by)];
                const uploaderName = uploader ? (uploader.name || uploader.username) : 'Unknown';

                // Show uploader info only for admins
                const uploaderInfo = (currentUser && currentUser.role === 'admin')
                    ? `<div style="font-size: 0.7rem; color: #6b7280; margin-top: 4px; display: flex; align-items: center;">
                         <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right:4px;">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                         </svg>
                         <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 120px;">${uploaderName}</span>
                       </div>`
                    : '';

                return `
                    <div class="task-attachment-card" style="background: white; border: 1px solid #e5e7eb; border-radius: 8px; padding: 1rem; cursor: pointer; transition: all 0.2s;" onclick="window.open('${imageUrl}', '_blank')">
                        <div style="aspect-ratio: 16/9; background: #f3f4f6; border-radius: 4px; margin-bottom: 0.5rem; display: flex; align-items: center; justify-content: center; overflow: hidden;">
                            ${isImage ?
                        `<img src="${imageUrl}" alt="${attachment.file_name}" style="width: 100%; height: 100%; object-fit: cover;">` :
                        `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2">
                                    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
                                    <polyline points="13 2 13 9 20 9"/>
                                </svg>`
                    }
                        </div>
                        <div style="font-size: 0.875rem; font-weight: 500; color: #1f2937; margin-bottom: 0.25rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${attachment.file_name}">${attachment.file_name}</div>
                        <div style="font-size: 0.75rem; color: #6b7280;">${fileExtension}</div>
                        ${uploaderInfo}
                    </div>
                `;
            }).join('');
        } else {
            attachmentsGrid.innerHTML = '<p style="color: #9ca3af; font-style: italic; grid-column: 1 / -1;">No attachments</p>';
        }
    } catch (error) {
        console.error('Load task attachments error:', error);
        attachmentsGrid.innerHTML = '<p style="color: #ef4444; grid-column: 1 / -1;">Failed to load attachments</p>';
    }
}

// Load attachments for task
async function loadTaskAttachments(taskId) {
    const uploadedFilesGrid = document.getElementById('uploadedFilesGrid');
    if (!uploadedFilesGrid) return;

    try {
        const response = await apiGetTaskAttachments(taskId);

        if (response.success && response.data && response.data.length > 0) {
            // Clear existing sample files
            uploadedFilesGrid.innerHTML = '';

            // Add each attachment
            response.data.forEach(attachment => {
                const fileCard = createUploadedFileCard(attachment);
                uploadedFilesGrid.appendChild(fileCard);
            });
        }
    } catch (error) {
        console.error('Load attachments error:', error);
    }
}

// Delete comment function (global so it can be called from onclick)
async function deleteComment(commentId) {
    const confirmed = await Swal.fire({
        title: 'Delete Comment?',
        text: 'Are you sure you want to delete this comment?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, delete it!'
    });

    if (!confirmed.isConfirmed) return;

    try {
        const response = await apiDeleteComment(commentId);

        if (response.success) {
            // Reload comments
            const taskId = getTaskIdFromURL();
            await loadComments(taskId);

            Swal.fire({
                icon: 'success',
                title: 'Deleted!',
                text: 'Comment has been deleted.',
                timer: 1500,
                showConfirmButton: false
            });
        }
    } catch (error) {
        console.error('Delete comment error:', error);
        Swal.fire('Error', `Failed to delete comment: ${error.message}`, 'error');
    }
}


// Get attachments from localStorage
function getAttachments(taskId) {
    const attachments = localStorage.getItem(`task_${taskId}_attachments`);
    return attachments ? JSON.parse(attachments) : [];
}

// Save attachments to localStorage
function saveAttachments(taskId, attachments) {
    localStorage.setItem(`task_${taskId}_attachments`, JSON.stringify(attachments));
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Get file icon based on type
function getFileIcon(fileType) {
    if (fileType.startsWith('image/')) {
        return `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
            </svg>
        `;
    } else if (fileType === 'application/pdf') {
        return `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10 9 9 9 8 9"/>
            </svg>
        `;
    } else {
        return `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
                <polyline points="13 2 13 9 20 9"/>
            </svg>
        `;
    }
}

// Load attachments
function loadAttachments(task) {
    const attachmentsContainer = document.getElementById('taskAttachments');
    if (!attachmentsContainer) return;

    const taskId = task.id;
    const attachments = getAttachments(taskId);

    if (attachments.length === 0) {
        attachmentsContainer.innerHTML = `
            <div class="empty-attachments">
                No attachments yet. Click "Upload File" to add files.
            </div>
        `;
        return;
    }

    attachmentsContainer.innerHTML = attachments.map((attachment, index) => {
        const isImage = attachment.type.startsWith('image/');
        const previewHTML = isImage
            ? `<div class="attachment-preview"><img src="${attachment.data}" alt="${attachment.name}"></div>`
            : '';

        return `
            <div class="attachment-card">
                <div class="attachment-icon">
                    ${getFileIcon(attachment.type)}
                </div>
                <div class="attachment-info">
                    <div class="attachment-name">${attachment.name}</div>
                    <div class="attachment-type">
                        ${attachment.type.split('/')[1].toUpperCase()}
                        <span class="attachment-size">${formatFileSize(attachment.size)}</span>
                    </div>
                </div>
                ${previewHTML}
                <button class="delete-attachment-btn" onclick="deleteAttachment(${taskId}, ${index})">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        `;
    }).join('');
}

// Delete attachment
async function deleteAttachment(taskId, index) {
    if (!confirm(window.i18n.get('confirm_delete_attachment'))) {
        return;
    }

    const attachments = getAttachments(taskId);
    attachments.splice(index, 1);
    saveAttachments(taskId, attachments);

    // Reload attachments
    const tasks = await getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        loadAttachments(task);
    }
}

// Add File button handler (sidebar)
const addFileBtn = document.getElementById('addFileBtn');
const fileInput = document.getElementById('fileInput');

if (addFileBtn && fileInput) {
    addFileBtn.addEventListener('click', function () {
        fileInput.click();
    });

    fileInput.addEventListener('change', function (e) {
        const files = e.target.files;
        if (files.length === 0) return;

        const taskId = getTaskIdFromURL();
        const attachments = getAttachments(taskId);

        // Process each file
        Array.from(files).forEach(file => {
            // Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert(window.i18n.get('msg_file_too_large', { name: file.name }));
                return;
            }

            const reader = new FileReader();

            reader.onload = async function (event) {
                const attachment = {
                    id: Date.now() + Math.random(),
                    name: file.name,
                    type: file.type,
                    size: file.size,
                    data: event.target.result,
                    uploadedAt: new Date().toISOString()
                };

                attachments.push(attachment);
                saveAttachments(taskId, attachments);

                // Reload attachments
                const tasks = await getTasks();
                const task = tasks.find(t => t.id === taskId);
                if (task) {
                    loadAttachments(task);
                }
            };

            // Read file as base64
            reader.readAsDataURL(file);
        });

        // Reset file input
        fileInput.value = '';
    });
}

// Submit button handler
const taskSubmitBtn = document.getElementById('taskSubmitBtn');
if (taskSubmitBtn) {
    taskSubmitBtn.addEventListener('click', async function () {
        const taskId = getTaskIdFromURL();

        if (!confirm(window.i18n.get('confirm_submit_task'))) {
            return;
        }

        // Get tasks from localStorage
        const tasks = await getTasks();
        const taskIndex = tasks.findIndex(t => t.id === taskId);

        if (taskIndex !== -1) {
            // Update task status to done
            tasks[taskIndex].status = 'done';

            // Save back to localStorage
            localStorage.setItem('tasks', JSON.stringify(tasks));

            // Update UI
            const taskStatus = document.getElementById('taskStatus');
            if (taskStatus) {
                taskStatus.textContent = 'Completed';
                taskStatus.className = 'task-status-badge completed';
            }

            // Show success message
            alert(window.i18n.get('msg_submit_success'));

            // Optional: Redirect to dashboard after a short delay
            // setTimeout(() => {
            //     window.location.href = 'dashboard.html';
            // }, 1500);
        } else {
            alert('Error: Task not found!');
        }
    });
}

// Get comments from localStorage
function getComments(taskId) {
    const comments = localStorage.getItem(`task_${taskId}_comments`);
    return comments ? JSON.parse(comments) : [];
}

// Save comments to localStorage
function saveComments(taskId, comments) {
    localStorage.setItem(`task_${taskId}_comments`, JSON.stringify(comments));
}

// Load comments
async function loadComments(taskId) {
    const commentsList = document.getElementById('commentsList');
    if (!commentsList) return;

    try {
        const response = await apiGetTaskComments(taskId);

        if (!response.success || !response.data || response.data.length === 0) {
            commentsList.innerHTML = `
                <div class="empty-comments">
                    No comments yet. Be the first to comment!
                </div>
            `;
            return;
        }

        commentsList.innerHTML = response.data.map(comment => {
            const initial = comment.user.name.charAt(0).toUpperCase();
            const commentDate = new Date(comment.created_at);
            return `
                <div class="comment-item" data-comment-id="${comment.id}">
                    <div class="comment-header">
                        <div class="comment-avatar">${initial}</div>
                        <div class="comment-author-info">
                            <div class="comment-author">${comment.user.name}</div>
                            <div class="comment-date">${formatRelativeTime(commentDate)}</div>
                        </div>
                        ${currentUser.id === comment.user_id ? `
                            <button class="delete-comment-btn" onclick="deleteComment(${comment.id})" title="Delete comment">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                            </button>
                        ` : ''}
                    </div>
                    <div class="comment-text">${comment.comment}</div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Load comments error:', error);
        commentsList.innerHTML = `
            <div class="empty-comments">
                Failed to load comments. Please try again.
            </div>
        `;
    }
}

// Add comment button
const addCommentBtn = document.getElementById('addCommentBtn');
const commentInputContainer = document.getElementById('commentInputContainer');
const cancelCommentBtn = document.getElementById('cancelCommentBtn');
const submitCommentBtn = document.getElementById('submitCommentBtn');
const commentTextarea = document.getElementById('commentTextarea');

if (addCommentBtn) {
    addCommentBtn.addEventListener('click', function () {
        commentInputContainer.style.display = 'block';
        addCommentBtn.style.display = 'none';
        commentTextarea.focus();
    });
}

if (cancelCommentBtn) {
    cancelCommentBtn.addEventListener('click', function () {
        commentInputContainer.style.display = 'none';
        addCommentBtn.style.display = 'inline-flex';
        commentTextarea.value = '';
    });
}

if (submitCommentBtn) {
    submitCommentBtn.addEventListener('click', async function () {
        const commentText = commentTextarea.value.trim();

        if (!commentText) {
            Swal.fire('Error', 'Please write a comment', 'error');
            return;
        }

        const taskId = getTaskIdFromURL();

        try {
            const response = await apiCreateComment(taskId, {
                user_id: currentUser.id,
                comment: commentText
            });

            if (response.success) {
                // Reload comments
                await loadComments(taskId);

                // Reset form
                commentInputContainer.style.display = 'none';
                addCommentBtn.style.display = 'inline-flex';
                commentTextarea.value = '';

                Swal.fire({
                    icon: 'success',
                    title: 'Comment Added!',
                    timer: 1500,
                    showConfirmButton: false
                });
            }
        } catch (error) {
            console.error('Comment error:', error);
            Swal.fire('Error', `Failed to add comment: ${error.message}`, 'error');
        }
    });
}

// Initialize page - only run if we're on the actual task detail page
// Check for task-specific elements to ensure we're on the right page
const taskTitle = document.getElementById('taskTitle');

if (taskTitle) {
    // We're on task-detail page, safe to load
    loadTaskDetails();
}
