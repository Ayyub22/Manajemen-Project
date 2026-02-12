// Bug Tracker Page JavaScript - Backend API Integration

let bugsData = [];
let workspacesData = [];
let currentEditingBugId = null;

// Function to get icon color based on status
function getIconColor(status) {
    const statusColors = {
        'open': 'red',
        'in_progress': 'yellow',
        'resolved': 'green',
        'closed': 'blue'
    };
    return statusColors[status] || 'gray';
}

// Function to get icon text from title
function getIconText(title) {
    const words = title.trim().split(' ');
    if (words.length >= 2) {
        return (words[0][0] + words[1][0]).toUpperCase();
    }
    return title.substring(0, 2).toUpperCase();
}

// Function to load bugs from backend
async function loadBugs() {
    try {
        const response = await apiGetBugs();
        if (response.success) {
            bugsData = response.data;
            renderBugs();
        } else {
            console.error('Failed to load bugs:', response.message);
            bugsData = [];
            renderBugs();
        }
    } catch (error) {
        console.error('Error loading bugs:', error);
        bugsData = [];
        renderBugs();
    }
}

// Function to load workspaces for dropdown
async function loadWorkspaces() {
    try {
        const response = await apiGetWorkspaces();
        if (response.success) {
            workspacesData = response.data;
            populateWorkspaceDropdown();
        }
    } catch (error) {
        console.error('Error loading workspaces:', error);
    }
}

// Function to populate workspace dropdown
function populateWorkspaceDropdown() {
    const dropdown = document.getElementById('bugProject');
    if (!dropdown) return;

    // Clear existing options except first
    dropdown.innerHTML = '<option value="">Select Project</option>';

    workspacesData.forEach(workspace => {
        const option = document.createElement('option');
        option.value = workspace.id;
        option.textContent = workspace.name;
        dropdown.appendChild(option);
    });
}

// Function to format timestamp
function formatTimestamp(dateString) {
    if (!dateString) return 'Unknown';

    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
}

// Function to render bug items
function renderBugs() {
    const bugList = document.getElementById('bugList');
    if (!bugList) return;

    bugList.innerHTML = '';

    if (bugsData.length === 0) {
        bugList.innerHTML = '<div style="text-align: center; padding: 40px; color: #666;">No bugs found. Click "Report Bug" to create one.</div>';
        updateBugStats();
        return;
    }

    bugsData.forEach(bug => {
        const iconColor = getIconColor(bug.status);
        const iconText = getIconText(bug.title);
        const workspaceName = bug.workspace ? bug.workspace.name : 'Unknown Project';
        const reporterName = bug.reporter ? bug.reporter.name : 'Unknown';

        const bugItem = document.createElement('div');
        bugItem.className = 'bug-item';
        bugItem.style.cursor = 'pointer';

        // Map backend status to frontend status
        let displayStatus = bug.status;
        if (bug.status === 'in_progress') displayStatus = 'progress';

        bugItem.innerHTML = `
            <div class="bug-icon icon-${iconColor}">
                <span style="color: white; font-weight: 600; font-size: 0.875rem;">${iconText}</span>
            </div>
            <div class="bug-content">
                <div class="bug-title">${bug.title}</div>
                <div class="bug-meta">
                    <div class="bug-meta-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                        </svg>
                        <span>${workspaceName}</span>
                    </div>
                    <div class="bug-meta-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                        </svg>
                        <span>Reported by ${reporterName}</span>
                    </div>
                    <div class="bug-meta-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span>${formatTimestamp(bug.created_at)}</span>
                    </div>
                </div>
                <div class="bug-description">${bug.description || 'No description'}</div>
            </div>
            <div class="bug-status status-${displayStatus}">
                ${displayStatus === 'progress' ? window.i18n.get('status_progress') : displayStatus === 'open' ? window.i18n.get('status_open') : window.i18n.get('status_resolved')}
            </div>
            <div class="bug-actions">
                <button class="bug-action-btn" onclick="event.stopPropagation(); deleteBug(${bug.id})">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                </button>
            </div>
        `;

        // Add click handler to edit bug
        bugItem.addEventListener('click', function () {
            editBug(bug.id);
        });

        bugList.appendChild(bugItem);
    });

    // Update statistics
    updateBugStats();
}

// Function to update bug statistics
function updateBugStats() {
    const openCount = bugsData.filter(bug => bug.status === 'open').length;
    const progressCount = bugsData.filter(bug => bug.status === 'in_progress').length;
    const resolvedCount = bugsData.filter(bug => bug.status === 'resolved' || bug.status === 'closed').length;

    const openBugsCount = document.getElementById('openBugsCount');
    const progressBugsCount = document.getElementById('progressBugsCount');
    const resolvedBugsCount = document.getElementById('resolvedBugsCount');

    if (openBugsCount) openBugsCount.textContent = openCount;
    if (progressBugsCount) progressBugsCount.textContent = progressCount;
    if (resolvedBugsCount) resolvedBugsCount.textContent = resolvedCount;
}

// Function to open modal for creating new bug
function openReportBugModal() {
    currentEditingBugId = null;
    const modal = document.getElementById('bugModalOverlay');
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('bugForm');

    if (modal && modalTitle && form) {
        modalTitle.textContent = window.i18n.get('modal_report_bug_title');
        form.reset();
        modal.classList.add('active');
    }
}

// Function to open modal for editing existing bug
function editBug(bugId) {
    const bug = bugsData.find(b => b.id === bugId);
    if (!bug) return;

    currentEditingBugId = bugId;
    const modal = document.getElementById('bugModalOverlay');
    const modalTitle = document.getElementById('modalTitle');

    if (modal && modalTitle) {
        modalTitle.textContent = window.i18n.get('modal_edit_bug_title');

        // Populate form with bug data
        document.getElementById('bugProject').value = bug.workspace_id || '';
        document.getElementById('bugRelatedTask').value = bug.related_task || '';
        document.getElementById('bugTitle').value = bug.title;
        document.getElementById('bugDescription').value = bug.description;

        // Map backend status to frontend status
        let formStatus = bug.status;
        if (bug.status === 'in_progress') formStatus = 'progress';
        document.getElementById('bugStatus').value = formStatus;

        modal.classList.add('active');
    }
}

// Function to close modal
function closeModal() {
    const modal = document.getElementById('bugModalOverlay');
    if (modal) {
        modal.classList.remove('active');
        currentEditingBugId = null;
        document.getElementById('bugForm').reset();
    }
}

// Function to save bug (create or update)
async function saveBug(event) {
    event.preventDefault();

    const workspaceId = document.getElementById('bugProject').value;
    const relatedTask = document.getElementById('bugRelatedTask').value;
    const title = document.getElementById('bugTitle').value;
    const description = document.getElementById('bugDescription').value;
    let status = document.getElementById('bugStatus').value;

    // Map frontend status to backend status
    if (status === 'progress') status = 'in_progress';

    // Validate required fields
    if (!workspaceId || !title || !description || !status) {
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: window.i18n.get('alert_fill_required')
        });
        return;
    }

    const bugData = {
        workspace_id: parseInt(workspaceId),
        title: title,
        description: description,
        status: status
    };

    try {
        if (currentEditingBugId) {
            // Update existing bug
            const response = await apiUpdateBug(currentEditingBugId, bugData);
            if (response.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Updated!',
                    text: 'Bug has been updated successfully.',
                    timer: 1500,
                    showConfirmButton: false
                });
                await loadBugs();
                closeModal();
            } else {
                throw new Error(response.message || 'Failed to update bug');
            }
        } else {
            // Create new bug
            const response = await apiCreateBug(bugData);
            if (response.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Created!',
                    text: 'Bug has been reported successfully.',
                    timer: 1500,
                    showConfirmButton: false
                });
                await loadBugs();
                closeModal();
            } else {
                throw new Error(response.message || 'Failed to create bug');
            }
        }
    } catch (error) {
        console.error('Error saving bug:', error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to save bug. Please try again.'
        });
    }
}

// Function to delete a bug
async function deleteBug(bugId) {
    const bug = bugsData.find(b => b.id === bugId);
    if (!bug) return;

    Swal.fire({
        title: window.i18n.get('confirm_delete_bug'),
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                const response = await apiDeleteBug(bugId);
                if (response.success) {
                    await loadBugs();
                    Swal.fire(
                        'Deleted!',
                        'Bug has been deleted.',
                        'success'
                    );
                } else {
                    throw new Error(response.message || 'Failed to delete bug');
                }
            } catch (error) {
                console.error('Error deleting bug:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Failed to delete bug. Please try again.'
                });
            }
        }
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', async function () {
    // Load workspaces and bugs from backend
    await loadWorkspaces();
    await loadBugs();

    // Report Bug button handler
    const reportBugBtn = document.getElementById('reportBugBtn');
    if (reportBugBtn) {
        reportBugBtn.addEventListener('click', openReportBugModal);
    }

    // Close modal button handlers
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelModalBtn = document.getElementById('cancelModalBtn');
    const modalOverlay = document.getElementById('bugModalOverlay');

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }

    if (cancelModalBtn) {
        cancelModalBtn.addEventListener('click', closeModal);
    }

    // Close modal when clicking outside
    if (modalOverlay) {
        modalOverlay.addEventListener('click', function (e) {
            if (e.target === modalOverlay) {
                closeModal();
            }
        });
    }

    // Form submit handler
    const bugForm = document.getElementById('bugForm');
    if (bugForm) {
        bugForm.addEventListener('submit', saveBug);
    }
});
