// Members Page JavaScript

let workspaces = [];
let currentWorkspaceId = null;
let currentUser = null;

document.addEventListener('DOMContentLoaded', async function () {
    // Check authentication
    currentUser = checkAuth();
    if (!currentUser || currentUser.role !== 'admin') {
        // Redirect if not admin (double check)
        window.location.href = '../../index.html';
        return;
    }

    // Initialize
    await loadWorkspaces();

    // Event Listeners
    setupEventListeners();
});

async function loadWorkspaces() {
    try {
        const response = await apiGetWorkspaces();
        if (response.success) {
            workspaces = response.data;
            renderWorkspaceSelect();
        }
    } catch (error) {
        console.error('Error loading workspaces:', error);
        Swal.fire('Error', 'Gagal memuat data workspace', 'error');
    }
}

function renderWorkspaceSelect() {
    const select = document.getElementById('workspaceSelect');
    if (!select) return;

    select.innerHTML = '';

    if (workspaces.length === 0) {
        select.innerHTML = '<option value="">Tidak ada workspace</option>';
        return;
    }

    workspaces.forEach(ws => {
        const option = document.createElement('option');
        option.value = ws.id;
        option.textContent = ws.name;
        select.appendChild(option);
    });

    // Select first workspace by default or restore selection
    if (workspaces.length > 0) {
        currentWorkspaceId = workspaces[0].id;
        select.value = currentWorkspaceId;
        loadMembers(currentWorkspaceId);
    }
}

function loadMembers(workspaceId) {
    const workspace = workspaces.find(w => w.id == workspaceId);
    if (!workspace) return;

    currentWorkspaceId = workspaceId;
    updateWorkspaceInfo(workspace);

    const membersList = document.getElementById('membersList');
    const members = workspace.members || []; // API returns members

    membersList.innerHTML = '';

    if (members.length === 0) {
        membersList.innerHTML = `
            <div class="members-empty">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <h3>Tidak ada anggota</h3>
                <p>Undang anggota untuk berkolaborasi di workspace ini</p>
            </div>
        `;
    } else {
        // Update header count
        const membersHeader = document.querySelector('.members-header h3');
        if (membersHeader) {
            membersHeader.textContent = `Anggota Ruang Kerja (${members.length})`;
        }

        members.forEach(member => {
            const memberItem = createMemberItem(member);
            membersList.appendChild(memberItem);
        });
    }
}

function updateWorkspaceInfo(workspace) {
    const title = document.querySelector('.workspace-details h2');
    const avatar = document.querySelector('.workspace-avatar');

    if (title) title.textContent = workspace.name;
    if (avatar) avatar.textContent = workspace.name.charAt(0).toUpperCase();
}

function createMemberItem(member) {
    const item = document.createElement('div');
    item.className = 'member-item';

    const role = member.pivot?.role || 'member'; // Access pivot role
    const roleClass = role === 'admin' ? 'role-admin' : 'role-member';
    const roleText = role.charAt(0).toUpperCase() + role.slice(1);

    // Status Badge
    const status = member.pivot?.status || 'active';
    let statusHtml = '';
    // Show badge only if pending or declined (for admin visibility)
    if (status === 'pending') {
        statusHtml = `<span style="margin-left: 8px; font-size: 0.75rem; padding: 2px 8px; border-radius: 12px; background: #fbbf24; color: #000; font-weight: 600;">Pending</span>`;
    } else if (status === 'declined') {
        statusHtml = `<span style="margin-left: 8px; font-size: 0.75rem; padding: 2px 8px; border-radius: 12px; background: #ef4444; color: #fff; font-weight: 600;">Ditolak</span>`;
    }

    // Use UI Avatars if no avatar provided
    const avatarUrl = member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=random&color=fff`;

    item.innerHTML = `
        <div class="member-info">
            <img src="${avatarUrl}" alt="${member.name}" class="member-avatar">
            <div class="member-details">
                <div class="member-name">
                    ${member.name}
                    ${statusHtml}
                </div>
                <div class="member-email">${member.email}</div>
            </div>
        </div>
        <div class="member-role ${roleClass}">${roleText}</div>
        <div class="member-actions">
            <!-- Edit disabled for MVP -->
            <!-- <button class="member-action-btn" onclick="editMember(${member.id})" title="Edit Role">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
            </button> -->
            <button class="member-action-btn delete" onclick="removeMember(${member.id}, '${member.name}')" title="${status === 'pending' ? 'Batalkan Undangan' : 'Hapus Anggota'}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
            </button>
        </div>
    `;

    return item;
}

function setupEventListeners() {
    const select = document.getElementById('workspaceSelect');
    if (select) {
        select.addEventListener('change', (e) => {
            loadMembers(e.target.value);
        });
    }

    const inviteBtn = document.getElementById('inviteBtn');
    if (inviteBtn) {
        inviteBtn.onclick = inviteMember;
    }
}

async function inviteMember() {
    if (!currentWorkspaceId) return;

    try {
        const response = await apiGetUsers();
        if (!response.success) throw new Error('Gagal mengambil data user');

        const allUsers = response.data;
        const workspace = workspaces.find(w => w.id == currentWorkspaceId);
        const currentMemberIds = workspace ? workspace.members.map(m => m.id) : [];
        const availableUsers = allUsers.filter(u => !currentMemberIds.includes(u.id));

        if (availableUsers.length === 0) {
            Swal.fire('Info', 'Semua user sudah menjadi anggota workspace ini', 'info');
            return;
        }

        // Custom HTML for cleaner selection
        const optionsHtml = availableUsers.map(u =>
            `<option value="${u.id}">${u.name} (${u.email})</option>`
        ).join('');

        const { value: formValues } = await Swal.fire({
            title: 'Undang Anggota',
            html: `
                <div style="text-align: left; margin-bottom: 15px;">
                    <label for="swal-input-user" style="display: block; margin-bottom: 5px; font-weight: 500; font-size: 0.9rem;">Pilih User</label>
                    <select id="swal-input-user" class="swal2-input" style="width: 100%; margin: 0; padding: 8px; font-size: 0.9rem;">
                        <option value="" disabled selected>-- Pilih User --</option>
                        ${optionsHtml}
                    </select>
                </div>
                <div style="text-align: left;">
                    <label for="swal-input-role" style="display: block; margin-bottom: 5px; font-weight: 500; font-size: 0.9rem;">Role</label>
                    <select id="swal-input-role" class="swal2-input" style="width: 100%; margin: 0; padding: 8px; font-size: 0.9rem;">
                        <option value="member">Member</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
            `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Kirim Undangan',
            cancelButtonText: 'Batal',
            customClass: {
                popup: 'swal-custom-popup'
            },
            preConfirm: () => {
                const user = document.getElementById('swal-input-user').value;
                const role = document.getElementById('swal-input-role').value;
                if (!user) {
                    Swal.showValidationMessage('Silakan pilih user terlebih dahulu');
                }
                return { userId: user, role: role };
            }
        });

        if (formValues) {
            // Using userId object from preConfirm: { userId: "...", role: "..." }
            const response = await apiAddWorkspaceMember(currentWorkspaceId, formValues.userId, formValues.role);

            if (response.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Undangan Terkirim!',
                    text: 'User telah diundang ke workspace.',
                    timer: 1500,
                    showConfirmButton: false
                });

                await loadWorkspaces();
                const select = document.getElementById('workspaceSelect');
                if (select) select.value = currentWorkspaceId;
                loadMembers(currentWorkspaceId);
            } else {
                Swal.fire('Gagal', response.message || 'Gagal mengirim undangan', 'error');
            }
        }
    } catch (error) {
        console.error('Error inviting member:', error);
        Swal.fire('Error', 'Terjadi kesalahan sistem', 'error');
    }
}

async function removeMember(userId, userName) {
    if (!currentWorkspaceId) return;

    const result = await Swal.fire({
        title: 'Hapus Anggota?',
        text: `Anda yakin ingin menghapus ${userName} dari workspace ini?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Ya, Hapus!',
        cancelButtonText: 'Batal'
    });

    if (result.isConfirmed) {
        try {
            const response = await apiRemoveWorkspaceMember(currentWorkspaceId, userId);
            if (response.success) {
                Swal.fire('Terhapus!', 'Anggota berhasil dihapus.', 'success');
                // Reload workspaces to get updated members list
                await loadWorkspaces();
                // Restore selection and view
                const select = document.getElementById('workspaceSelect');
                if (select) select.value = currentWorkspaceId;
                loadMembers(currentWorkspaceId);
            } else {
                Swal.fire('Gagal', response.message || 'Gagal menghapus anggota', 'error');
            }
        } catch (error) {
            console.error('Error removing member:', error);
            Swal.fire('Error', 'Terjadi kesalahan sistem', 'error');
        }
    }
}
