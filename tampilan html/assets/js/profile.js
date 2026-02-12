// Profile Page JavaScript
const currentUser = checkAuth();

document.addEventListener('DOMContentLoaded', function () {
    if (currentUser) {
        loadProfileData();
    }
});

// Note: Auth, Header, and common User Menu logic are handled by main.js

// Load profile data
function loadProfileData() {
    // Update profile header
    document.getElementById('profileAvatarLarge').src = currentUser.avatar;
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileRole').textContent = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
    document.getElementById('profileEmail').textContent = currentUser.username + '@company.com';

    // Update personal information form
    document.getElementById('fullName').value = currentUser.name;
    document.getElementById('username').value = currentUser.username;
    document.getElementById('email').value = currentUser.username + '@company.com';
    document.getElementById('phone').value = currentUser.phone || '';

    // Update account information
    document.getElementById('accountRole').textContent = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
    document.getElementById('memberSince').textContent = formatDate('2026-01-01');

    // Load activity statistics
    loadActivityStats();
}

// Load activity statistics
function loadActivityStats() {
    const projects = getProjects();
    const tasks = getTasks();

    // Filter based on user role
    let userProjects = projects;
    let userTasks = tasks;

    if (currentUser.role === 'developer') {
        userProjects = projects.filter(p => p.team.includes(currentUser.username));
        userTasks = tasks.filter(t => t.assignedTo === currentUser.name);
    }

    // Calculate stats
    const projectsCount = userProjects.length;
    const tasksCount = userTasks.length;
    const completedTasks = userTasks.filter(t => t.status === 'done').length;
    const completionRate = tasksCount > 0 ? Math.round((completedTasks / tasksCount) * 100) : 0;

    // Update UI
    document.getElementById('projectsCount').textContent = projectsCount;
    document.getElementById('tasksCount').textContent = tasksCount;
    document.getElementById('completionRate').textContent = completionRate + '%';
}

// Edit personal information
const editPersonalBtn = document.getElementById('editPersonalBtn');
const personalActions = document.getElementById('personalActions');
const cancelPersonalBtn = document.getElementById('cancelPersonalBtn');
const savePersonalBtn = document.getElementById('savePersonalBtn');

const personalInputs = [
    document.getElementById('fullName'),
    document.getElementById('username'),
    document.getElementById('email'),
    document.getElementById('phone')
];

editPersonalBtn.addEventListener('click', function () {
    // Enable inputs
    personalInputs.forEach(input => {
        if (input.id !== 'username') { // Username cannot be changed
            input.disabled = false;
        }
    });

    // Show actions
    personalActions.style.display = 'flex';
    editPersonalBtn.style.display = 'none';
});

cancelPersonalBtn.addEventListener('click', function () {
    // Disable inputs
    personalInputs.forEach(input => input.disabled = true);

    // Hide actions
    personalActions.style.display = 'none';
    editPersonalBtn.style.display = 'block';

    // Reset values
    loadProfileData();
});

savePersonalBtn.addEventListener('click', function () {
    // Get values
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();

    // Validate
    if (!fullName) {
        alert(window.i18n.get('alert_fullname_required'));
        return;
    }

    if (!email || !email.includes('@')) {
        alert(window.i18n.get('alert_email_required'));
        return;
    }

    // Update current user
    currentUser.name = fullName;
    currentUser.phone = phone;

    // Update in users array
    const users = getUsers();
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex !== -1) {
        users[userIndex].name = fullName;
        users[userIndex].phone = phone;
        localStorage.setItem('users', JSON.stringify(users));
    }

    // Update session
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));

    // Disable inputs
    personalInputs.forEach(input => input.disabled = true);

    // Hide actions
    personalActions.style.display = 'none';
    editPersonalBtn.style.display = 'block';

    // Show success message
    alert(window.i18n.get('alert_profile_updated'));

    // Reload page to reflect changes
    window.location.reload();
});

// Change password
const changePasswordBtn = document.getElementById('changePasswordBtn');

changePasswordBtn.addEventListener('click', function () {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validate
    if (!currentPassword || !newPassword || !confirmPassword) {
        alert(window.i18n.get('alert_password_required'));
        return;
    }

    if (currentPassword !== currentUser.password) {
        alert(window.i18n.get('alert_password_incorrect'));
        return;
    }

    if (newPassword.length < 6) {
        alert(window.i18n.get('alert_password_min_length'));
        return;
    }

    if (newPassword !== confirmPassword) {
        alert(window.i18n.get('alert_password_mismatch'));
        return;
    }

    // Update password
    currentUser.password = newPassword;

    // Update in users array
    const users = getUsers();
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex !== -1) {
        users[userIndex].password = newPassword;
        localStorage.setItem('users', JSON.stringify(users));
    }

    // Update session
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));

    // Clear password fields
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';

    // Show success message
    alert(window.i18n.get('alert_password_changed'));
});

// Avatar edit button (placeholder)
const avatarEditBtn = document.getElementById('avatarEditBtn');
avatarEditBtn.addEventListener('click', function () {
    alert(window.i18n.get('alert_avatar_soon'));
});
