// Settings Page JavaScript

// Check authentication
const currentUser = checkAuth();

if (currentUser) {
    // Load settings
    loadSettings();
}



// Tab Navigation
const tabButtons = document.querySelectorAll('.settings-nav-item');
const tabContents = document.querySelectorAll('.settings-tab');

tabButtons.forEach(button => {
    button.addEventListener('click', function () {
        const tabName = this.getAttribute('data-tab');

        // Remove active class from all buttons and tabs
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabContents.forEach(tab => tab.classList.remove('active'));

        // Add active class to clicked button and corresponding tab
        this.classList.add('active');
        document.getElementById(tabName + '-tab').classList.add('active');
    });
});

// Get settings from localStorage
function getSettings() {
    const defaultSettings = {
        notifications: {
            emailTaskAssign: true,
            emailProjectUpdate: true,
            emailMentions: true,
            pushNotifications: false,
            soundAlerts: false
        },
        appearance: {
            theme: 'light',
            compactMode: false,
            showAnimations: true
        },
        privacy: {
            profileVisibility: true,
            activityStatus: true
        },
        preferences: {
            language: 'id',
            timezone: 'Asia/Jakarta',
            defaultView: 'grid',
            autoRefresh: false
        }
    };

    const settings = localStorage.getItem('userSettings');
    return settings ? JSON.parse(settings) : defaultSettings;
}

// Save settings to localStorage
function saveSettings(settings) {
    localStorage.setItem('userSettings', JSON.stringify(settings));
}

// Load settings from API
async function loadSettings() {
    // Check if user is authenticated
    const token = sessionStorage.getItem('authToken');
    if (!token) {
        console.warn('No auth token found, redirecting to login...');
        window.location.href = '../../index.html';
        return;
    }

    try {
        const response = await apiGetUserPreferences();
        if (response.success && response.data) {
            const settings = response.data;

            // Load notification settings
            if (settings.notifications) {
                document.getElementById('emailTaskAssign').checked = settings.notifications.emailTaskAssign ?? true;
                document.getElementById('emailProjectUpdate').checked = settings.notifications.emailProjectUpdate ?? true;
                document.getElementById('emailMentions').checked = settings.notifications.emailMentions ?? true;
                document.getElementById('pushNotifications').checked = settings.notifications.pushNotifications ?? false;
                document.getElementById('soundAlerts').checked = settings.notifications.soundAlerts ?? false;
            }

            // Load appearance settings
            if (settings.appearance) {
                document.getElementById('compactMode').checked = settings.appearance.compactMode ?? false;
                document.getElementById('showAnimations').checked = settings.appearance.showAnimations ?? true;

                // Set active theme
                const theme = settings.appearance.theme || 'light';
                document.querySelectorAll('.theme-option').forEach(option => {
                    option.classList.remove('active');
                    if (option.getAttribute('data-theme') === theme) {
                        option.classList.add('active');
                    }
                });
                applyTheme(theme);
            }

            // Load privacy settings
            if (settings.privacy) {
                document.getElementById('profileVisibility').checked = settings.privacy.profileVisibility ?? true;
                document.getElementById('activityStatus').checked = settings.privacy.activityStatus ?? true;
            }

            // Load preference settings
            if (settings.preferences) {
                document.getElementById('language').value = settings.preferences.language || 'id';
                if (window.i18n) {
                    window.i18n.setLanguage(settings.preferences.language || 'id');
                }
                document.getElementById('timezone').value = settings.preferences.timezone || 'Asia/Jakarta';
                document.getElementById('defaultView').value = settings.preferences.defaultView || 'grid';
                document.getElementById('autoRefresh').checked = settings.preferences.autoRefresh ?? false;
            }
        }
    } catch (error) {
        console.error('Error loading settings:', error);

        // Handle authentication errors
        if (error.message && (error.message.includes('Unauthenticated') || error.message.includes('Unauthorized'))) {
            console.warn('Session expired or invalid token, redirecting...');
            sessionStorage.removeItem('authToken');
            sessionStorage.removeItem('currentUser');
            window.location.href = '../../index.html';
            return;
        }

        // Load defaults if API fails
        loadDefaultSettings();
    }
}

function loadDefaultSettings() {
    // Set default values
    document.getElementById('emailTaskAssign').checked = true;
    document.getElementById('emailProjectUpdate').checked = true;
    document.getElementById('emailMentions').checked = true;
    document.getElementById('pushNotifications').checked = false;
    document.getElementById('soundAlerts').checked = false;
    document.getElementById('compactMode').checked = false;
    document.getElementById('showAnimations').checked = true;
    document.getElementById('profileVisibility').checked = true;
    document.getElementById('activityStatus').checked = true;
    document.getElementById('language').value = 'id';
    document.getElementById('timezone').value = 'Asia/Jakarta';
    document.getElementById('defaultView').value = 'grid';
    document.getElementById('autoRefresh').checked = false;
}

// Theme selection
document.querySelectorAll('.theme-option').forEach(option => {
    option.addEventListener('click', function () {
        document.querySelectorAll('.theme-option').forEach(opt => opt.classList.remove('active'));
        this.classList.add('active');
    });
});

// Save Notifications to API
document.getElementById('saveNotifications').addEventListener('click', async function () {
    const pushNotificationsEnabled = document.getElementById('pushNotifications').checked;
    const soundAlertsEnabled = document.getElementById('soundAlerts').checked;

    // Request notification permission if push notifications are being enabled
    if (pushNotificationsEnabled && 'Notification' in window) {
        if (Notification.permission === 'default') {
            const permission = await Notification.requestPermission();
            if (permission !== 'granted') {
                showErrorMessage('Notification permission denied');
                document.getElementById('pushNotifications').checked = false;
                return;
            }
        } else if (Notification.permission === 'denied') {
            showErrorMessage('Notification permission blocked');
            document.getElementById('pushNotifications').checked = false;
            return;
        }
    }

    const preferences = {
        notifications: {
            emailTaskAssign: document.getElementById('emailTaskAssign').checked,
            emailProjectUpdate: document.getElementById('emailProjectUpdate').checked,
            emailMentions: document.getElementById('emailMentions').checked,
            pushNotifications: pushNotificationsEnabled,
            soundAlerts: soundAlertsEnabled
        }
    };

    try {
        const response = await apiUpdateUserPreferences(preferences);
        if (response.success) {
            showSuccessMessage('Notification settings saved successfully!');
        } else {
            showErrorMessage('Failed to save notification settings');
        }
    } catch (error) {
        console.error('Error saving notifications:', error);
        showErrorMessage('Failed to save notification settings');
    }
});

// Save Appearance to API
document.getElementById('saveAppearance').addEventListener('click', async function () {
    const activeTheme = document.querySelector('.theme-option.active');
    const theme = activeTheme ? activeTheme.getAttribute('data-theme') : 'light';

    const preferences = {
        appearance: {
            theme: theme,
            compactMode: document.getElementById('compactMode').checked,
            showAnimations: document.getElementById('showAnimations').checked
        }
    };

    try {
        const response = await apiUpdateUserPreferences(preferences);
        if (response.success) {
            // Apply theme immediately
            applyTheme(theme);
            showSuccessMessage('Appearance settings saved successfully!');
        } else {
            showErrorMessage('Failed to save appearance settings');
        }
    } catch (error) {
        console.error('Error saving appearance:', error);
        showErrorMessage('Failed to save appearance settings');
    }
});

// Save Privacy to API
document.getElementById('savePrivacy').addEventListener('click', async function () {
    const preferences = {
        privacy: {
            profileVisibility: document.getElementById('profileVisibility').checked,
            activityStatus: document.getElementById('activityStatus').checked
        }
    };

    try {
        const response = await apiUpdateUserPreferences(preferences);
        if (response.success) {
            showSuccessMessage('Privacy settings saved successfully!');
        } else {
            showErrorMessage('Failed to save privacy settings');
        }
    } catch (error) {
        console.error('Error saving privacy:', error);
        showErrorMessage('Failed to save privacy settings');
    }
});

// Save Preferences to API
document.getElementById('savePreferences').addEventListener('click', async function () {
    const language = document.getElementById('language').value;

    const preferences = {
        preferences: {
            language: language,
            timezone: document.getElementById('timezone').value,
            defaultView: document.getElementById('defaultView').value,
            autoRefresh: document.getElementById('autoRefresh').checked
        }
    };

    try {
        const response = await apiUpdateUserPreferences(preferences);
        if (response.success) {
            // Update language via i18n
            if (window.i18n) {
                window.i18n.setLanguage(language);
            }
            showSuccessMessage('Preferences saved successfully!');
        } else {
            showErrorMessage('Failed to save preferences');
        }
    } catch (error) {
        console.error('Error saving preferences:', error);
        showErrorMessage('Failed to save preferences');
    }
});

// Show success message
function showSuccessMessage(message) {
    showToastMessage(message, 'success');
}

// Show error message
function showErrorMessage(message) {
    showToastMessage(message, 'error');
}

// Show toast message
function showToastMessage(message, type = 'success') {
    // Create toast notification
    const toast = document.createElement('div');
    const backgroundColor = type === 'success' ? '#16a34a' : '#dc2626';

    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${backgroundColor};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 9999;
        font-size: 0.9375rem;
        font-weight: 500;
        animation: slideIn 0.3s ease-out;
        max-width: 400px;
    `;
    toast.textContent = message;

    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(toast);

    // Remove after 4 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 300);
    }, 4000);
}

// Test notification sound
function testNotificationSound() {
    if (typeof notificationManager !== 'undefined') {
        // Play MP3 file directly for testing (bypass settings check)
        try {
            const audio = new Audio('../../assets/sounds/NOTIF.mp3');
            audio.volume = 1;
            audio.play()
                .then(() => {
                    showSuccessMessage(window.i18n.get('msg_sound_played'));
                })
                .catch(err => {
                    console.error('Error playing sound:', err);
                    showErrorMessage('Failed to play sound. Check if NOTIF.mp3 exists.');
                });
        } catch (error) {
            console.error('Error:', error);
            showErrorMessage('Failed to play sound.');
        }
    } else {
        showErrorMessage('Notification manager not loaded');
    }
}

// Test browser notification
async function testBrowserNotification() {
    if (typeof notificationManager !== 'undefined') {
        // Temporarily enable notifications for testing
        const originalSettings = notificationManager.getSettings();
        const testSettings = {
            ...originalSettings,
            notifications: {
                ...originalSettings.notifications,
                pushNotifications: true,
                soundAlerts: true
            }
        };

        // Save test settings temporarily
        localStorage.setItem('userSettings', JSON.stringify(testSettings));

        // Refresh settings in notification manager
        notificationManager.settings = testSettings;

        await notificationManager.notify(
            'Test Notification',
            'This is a test notification from Project Management System',
            { tag: 'test-notification' }
        );

        // Restore original settings
        localStorage.setItem('userSettings', JSON.stringify(originalSettings));
        notificationManager.settings = originalSettings;

        showSuccessMessage('Test notification sent!');
    } else {
        showErrorMessage('Notification manager not loaded');
    }
}

// ===== PRIVACY & SECURITY FUNCTIONS =====

// Wait for DOM to be fully loaded before attaching event listeners
document.addEventListener('DOMContentLoaded', function () {


    // View Active Sessions
    const viewSessionsBtn = document.getElementById('viewSessionsBtn');
    if (viewSessionsBtn) {
        viewSessionsBtn.addEventListener('click', function (e) {
            e.preventDefault(); // Prevent default action just in case
            openSessionsModal();
        });
    } else {
        console.error('View Sessions button not found!');
        // Fallback: Try to find by selector if ID fails for some reason
        const btnFallback = document.querySelector('[data-i18n="btn_view_sessions"]');
        if (btnFallback) {
            btnFallback.addEventListener('click', function () {
                openSessionsModal();
            });
        }
    }
});



function openSessionsModal() {
    console.log('openSessionsModal called'); // Debug log
    const modal = document.getElementById('sessionsModal');
    console.log('Sessions Modal element:', modal); // Debug log
    if (modal) {
        modal.classList.add('show'); // Add show class for CSS
        console.log('Modal show class added'); // Debug log
        loadActiveSessions();
    } else {
        console.error('Sessions Modal not found in DOM!');
    }
}

function closeSessionsModal() {
    const modal = document.getElementById('sessionsModal');
    if (modal) {
        modal.classList.remove('show'); // Remove show class
    }
}

async function loadActiveSessions() {
    const sessionsList = document.getElementById('sessionsList');
    if (!sessionsList) return;

    try {
        const response = await apiGetUserSessions();
        if (response.success && response.data) {
            const sessions = response.data;

            if (sessions.length === 0) {
                sessionsList.innerHTML = '<p style="text-align: center; color: var(--gray-500);">No active sessions found</p>';
                return;
            }

            sessionsList.innerHTML = sessions.map(session => `
                <div class="session-item" style="border: 1px solid var(--gray-200); border-radius: var(--radius-md); padding: var(--spacing-lg); margin-bottom: var(--spacing-md); ${session.is_current ? 'background: var(--primary-50); border-color: var(--primary-300);' : ''}">
                    <div style="display: flex; justify-content: space-between; align-items: start;">
                        <div style="flex: 1;">
                            <div style="display: flex; align-items: center; gap: var(--spacing-sm); margin-bottom: var(--spacing-sm);">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    ${session.device_type === 'mobile' ?
                    '<rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line>' :
                    '<rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line>'
                }
                                </svg>
                                <strong>${session.device_name || 'Unknown Device'}</strong>
                                ${session.is_current ? '<span style="background: var(--primary-600); color: white; padding: 0.125rem 0.5rem; border-radius: var(--radius-sm); font-size: 0.75rem; font-weight: 600;">Current</span>' : ''}
                            </div>
                            <div style="color: var(--gray-600); font-size: 0.875rem; margin-left: 28px;">
                                <div style="margin-bottom: 0.25rem;">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 0.25rem;">
                                        <circle cx="12" cy="12" r="10"></circle>
                                        <polyline points="12 6 12 12 16 14"></polyline>
                                    </svg>
                                    ${session.browser || 'Unknown Browser'} ${session.browser_version || ''}
                                </div>
                                ${session.location ? `
                                <div style="margin-bottom: 0.25rem;">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 0.25rem;">
                                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                        <circle cx="12" cy="10" r="3"></circle>
                                    </svg>
                                    ${session.location}
                                </div>
                                ` : ''}
                                <div>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 0.25rem;">
                                        <circle cx="12" cy="12" r="10"></circle>
                                        <line x1="2" y1="12" x2="22" y2="12"></line>
                                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                                    </svg>
                                    ${session.ip_address || 'Unknown IP'} • ${formatTimeAgo(session.last_active_at || session.created_at)}
                                </div>
                            </div>
                        </div>
                        ${!session.is_current ? `
                            <button class="btn-secondary" onclick="revokeSessionAPI(${session.id})" style="padding: 0.5rem 1rem; font-size: 0.875rem; background: var(--danger-50); color: var(--danger-700); border-color: var(--danger-300);">
                                Revoke
                            </button>
                        ` : ''}
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading sessions:', error);
        sessionsList.innerHTML = '<p style="text-align: center; color: var(--danger-600);">Failed to load sessions</p>';
    }
}

function formatTimeAgo(timestamp) {
    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
}

async function revokeSessionAPI(sessionId) {
    if (!confirm('Are you sure you want to revoke this session?')) return;

    try {
        const response = await apiRevokeSession(sessionId);
        if (response.success) {
            loadActiveSessions();
            showSuccessMessage('Session revoked successfully!');
        } else {
            showErrorMessage('Failed to revoke session');
        }
    } catch (error) {
        console.error('Error revoking session:', error);
        showErrorMessage('Failed to revoke session');
    }
}

// Close modals when clicking outside
window.addEventListener('click', function (e) {
    const twoFAModal = document.getElementById('twoFAModal');
    const sessionsModal = document.getElementById('sessionsModal');

    if (e.target === twoFAModal) {
        twoFAModal.classList.remove('show');
    }
    if (e.target === sessionsModal) {
        sessionsModal.classList.remove('show');
    }
});
