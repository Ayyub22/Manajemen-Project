// Boards Page JavaScript

// Load guest boards
async function loadGuestBoards(filter = '') {
    const grid = document.getElementById('guestBoardsGrid');
    const projects = await getProjects();

    // Filter projects based on search
    const filteredProjects = projects.filter(project =>
        project.name.toLowerCase().includes(filter.toLowerCase()) ||
        project.description.toLowerCase().includes(filter.toLowerCase())
    );

    grid.innerHTML = '';

    filteredProjects.forEach(project => {
        const card = createBoardCard(project);
        grid.appendChild(card);
    });

    if (filteredProjects.length === 0) {
        grid.innerHTML = `
            <div class="boards-empty" style="grid-column: 1 / -1;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                </svg>
                <h3>${window.i18n ? window.i18n.get('boards_empty_title') : 'No boards found'}</h3>
                <p>${window.i18n ? window.i18n.get('boards_empty_desc') : 'Try adjusting your search'}</p>
            </div>
        `;
    }
}

// Load your boards
function loadYourBoards() {
    const grid = document.getElementById('yourBoardsGrid');
    grid.innerHTML = '';

    // For now, we'll show a "Create New Board" card
    // You can add logic here to show user-specific boards if needed

    // Only show "Create New Board" card for admin users
    const isAdmin = currentUser && currentUser.role === 'admin';

    if (isAdmin) {
        // Add "Create New Board" card
        const createCard = document.createElement('div');
        createCard.className = 'board-card create-board-card';
        createCard.innerHTML = `
            <div class="create-board-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
            </div>
            <div class="create-board-text">${window.i18n ? window.i18n.get('boards_create_new') : 'Create New Board'}</div>
        `;
        createCard.addEventListener('click', function () {
            openCreateBoardModal();
        });
        grid.appendChild(createCard);
    } else {
        // For developers, show a message that they can only view boards
        grid.innerHTML = `
            <div class="boards-empty" style="grid-column: 1 / -1;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                </svg>
                <h3>View Only Access</h3>
                <p>You can view and work on assigned boards above</p>
            </div>
        `;
    }
}

// Open Create Board Modal
function openCreateBoardModal() {
    const modal = document.getElementById('createBoardModal');
    if (modal) {
        modal.classList.add('show');
        document.getElementById('boardName').focus();
    }
}

// Close Create Board Modal
function closeCreateBoardModal() {
    const modal = document.getElementById('createBoardModal');
    if (modal) {
        modal.classList.remove('show');
        document.getElementById('createBoardForm').reset();
    }
}

// Get project color based on ID
function getProjectColor(id) {
    const colors = ['#4f7cff', '#ff6b6b', '#51cf66', '#ffd43b', '#ff6b9d', '#845ef7'];
    return colors[id % colors.length];
}

// Create board card element
function createBoardCard(project) {
    const card = document.createElement('a');
    card.href = `project-detail.html?id=${project.id}`;
    card.className = 'board-card';

    // Generate initial from project name
    const initial = project.name.charAt(0).toUpperCase();
    const color = getProjectColor(project.id);

    const iconHTML = `<div style="font-size: 1.5rem; font-weight: 700; color: white;">${initial}</div>`;

    card.innerHTML = `
        <div class="board-icon" style="background: linear-gradient(135deg, ${color} 0%, ${color}dd 100%);">
            ${iconHTML}
        </div>
        <div class="board-info">
            <div class="board-name">${project.name}</div>
            <div class="board-description">${project.description || 'No description'}</div>
        </div>
        <div class="board-actions">
            <button class="board-action-btn edit-btn" data-id="${project.id}" title="Edit Board">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
            </button>
            <button class="board-action-btn delete-btn" data-id="${project.id}" title="Delete Board">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
            </button>
        </div>
    `;

    // Add event listeners for action buttons
    const editBtn = card.querySelector('.edit-btn');
    const deleteBtn = card.querySelector('.delete-btn');

    if (editBtn) {
        editBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            openEditBoardModal(project.id);
        });
    }

    if (deleteBtn) {
        deleteBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            deleteBoard(project.id);
        });
    }

    return card;
}

// Search functionality
const guestSearchInput = document.getElementById('guestBoardsSearch');
if (guestSearchInput) {
    guestSearchInput.addEventListener('input', function (e) {
        loadGuestBoards(e.target.value);
    });
}











// Note: Auth, Header, and User Info are handled by main.js

// Load boards on page load
(async function initBoards() {
    await loadGuestBoards();
    loadYourBoards();
})();

// Create Board Modal Event Listeners
const closeCreateBoardModalBtn = document.getElementById('closeCreateBoardModal');
const cancelCreateBoardBtn = document.getElementById('cancelCreateBoard');
const createBoardForm = document.getElementById('createBoardForm');
const createBoardModal = document.getElementById('createBoardModal');

if (closeCreateBoardModalBtn) {
    closeCreateBoardModalBtn.addEventListener('click', closeCreateBoardModal);
}

if (cancelCreateBoardBtn) {
    cancelCreateBoardBtn.addEventListener('click', closeCreateBoardModal);
}

// Close modal when clicking outside
if (createBoardModal) {
    createBoardModal.addEventListener('click', function (e) {
        if (e.target === createBoardModal) {
            closeCreateBoardModal();
        }
    });
}

// Edit Board Modal
let editingBoardId = null;

async function openEditBoardModal(boardId) {
    editingBoardId = boardId;
    const projects = await getProjects();
    const project = projects.find(p => p.id === boardId);

    if (!project) {
        alert(window.i18n.get('alert_board_not_found'));
        return;
    }

    // Populate form with existing data
    document.getElementById('boardName').value = project.name;
    document.getElementById('boardDescription').value = project.description || '';

    // Change modal title and button text
    const modalTitle = document.querySelector('#createBoardModal .modal-header h3');
    const submitBtn = document.querySelector('#createBoardModal .btn-primary');

    if (modalTitle) modalTitle.textContent = window.i18n.get('modal_edit_board_title');
    if (submitBtn) submitBtn.textContent = window.i18n.get('btn_update_board');

    // Open modal
    openCreateBoardModal();
}

// Handle Create/Edit Board Form Submission
if (createBoardForm) {
    createBoardForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        console.log('Form submitted - preventDefault called');

        const boardName = document.getElementById('boardName').value.trim();
        const boardDescription = document.getElementById('boardDescription').value.trim();

        console.log('Board data:', { boardName, boardDescription });

        if (!boardName) {
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: window.i18n.get('alert_enter_board_name')
            });
            return;
        }

        const projects = await getProjects();

        if (editingBoardId) {
            console.log('EDIT MODE - updating workspace:', editingBoardId);
            // EDIT MODE: Update existing board via API
            try {
                const response = await apiUpdateWorkspace(editingBoardId, {
                    name: boardName,
                    description: boardDescription || 'No description'
                });

                console.log('Update response:', response);

                if (response.success) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Updated!',
                        text: window.i18n.get('msg_board_updated', { name: boardName }),
                        timer: 1500,
                        showConfirmButton: false
                    });
                } else {
                    // Show error from API response
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: response.message || 'Failed to update board'
                    });
                    return;
                }
            } catch (error) {
                console.error('Update workspace error:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: error.message || 'Failed to update board. Check console for details.'
                });
                return;
            }

            // Reset edit mode
            editingBoardId = null;

            // Reset modal title and button
            const modalTitle = document.querySelector('#createBoardModal .modal-header h3');
            const submitBtn = document.querySelector('#createBoardModal .btn-primary');
            if (modalTitle) modalTitle.textContent = window.i18n.get('modal_create_board_title');
            if (submitBtn) submitBtn.textContent = window.i18n.get('btn_create_board');

        } else {
            console.log('CREATE MODE - creating new workspace');
            // CREATE MODE: Add new board via API
            try {
                const workspaceData = {
                    name: boardName,
                    description: boardDescription || 'No description',
                    status: 'to_do',
                    progress: 0
                };

                console.log('Sending workspace data:', workspaceData);
                console.log('Calling apiCreateWorkspace...');

                const response = await apiCreateWorkspace(workspaceData);

                console.log('Create response:', response);

                if (response.success) {
                    console.log('Workspace created successfully!');
                    Swal.fire({
                        icon: 'success',
                        title: 'Created!',
                        text: window.i18n.get('msg_board_created', { name: boardName }),
                        timer: 1500,
                        showConfirmButton: false
                    });
                } else {
                    console.error('API returned success=false:', response);
                    // Show error from API response
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: response.message || 'Failed to create board'
                    });
                    return;
                }
            } catch (error) {
                console.error('Create workspace error:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: error.message || 'Failed to create board. Check console for details.'
                });
                return;
            }
        }

        // Reload boards and close modal
        console.log('Reloading boards...');
        await loadGuestBoards();
        closeCreateBoardModal();
        console.log('Form submission complete');
    });
}

// Delete Board Function
async function deleteBoard(boardId) {
    const projects = await getProjects();
    const project = projects.find(p => p.id === boardId);

    if (!project) {
        alert(window.i18n.get('alert_board_not_found'));
        return;
    }

    Swal.fire({
        title: window.i18n.get('confirm_delete_board', { name: project.name }),
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
        if (result.isConfirmed) {
            // Delete via API
            try {
                const response = await apiDeleteWorkspace(boardId);

                if (response.success) {
                    // Reload boards
                    await loadGuestBoards();

                    Swal.fire({
                        icon: 'success',
                        title: 'Deleted!',
                        text: window.i18n.get('msg_board_deleted', { name: project.name }),
                        timer: 1500,
                        showConfirmButton: false
                    });
                }
            } catch (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Failed to delete board'
                });
            }
        }
    });
}
