// Notification System
// Handles browser notifications and sound alerts

class NotificationManager {
    constructor() {
        this.settings = this.getSettings();
        this.notificationPermission = 'default';
        this.audioContext = null;
        this.init();
    }

    init() {
        // Check if browser supports notifications
        if ('Notification' in window) {
            this.notificationPermission = Notification.permission;
        }
    }

    // Get user settings from localStorage
    getSettings() {
        const settings = localStorage.getItem('userSettings');
        if (settings) {
            return JSON.parse(settings);
        }
        return {
            notifications: {
                pushNotifications: false,
                soundAlerts: false
            }
        };
    }

    // Request notification permission
    async requestPermission() {
        if (!('Notification' in window)) {
            console.warn('This browser does not support notifications');
            return false;
        }

        if (Notification.permission === 'granted') {
            return true;
        }

        if (Notification.permission !== 'denied') {
            const permission = await Notification.requestPermission();
            this.notificationPermission = permission;
            return permission === 'granted';
        }

        return false;
    }

    // Play notification sound using Web Audio API
    playNotificationSound() {
        const settings = this.getSettings();

        if (!settings.notifications?.soundAlerts) {
            return; // Sound alerts disabled
        }

        try {
            // Create audio context if not exists
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }

            const context = this.audioContext;

            // Create oscillator for beep sound
            const oscillator = context.createOscillator();
            const gainNode = context.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(context.destination);

            // Configure sound
            oscillator.frequency.value = 800; // Frequency in Hz
            oscillator.type = 'sine';

            // Envelope for smooth sound
            gainNode.gain.setValueAtTime(0, context.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3, context.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.5);

            // Play sound
            oscillator.start(context.currentTime);
            oscillator.stop(context.currentTime + 0.5);

        } catch (error) {
            console.error('Error playing notification sound:', error);
        }
    }

    // Alternative: Play sound from audio file (if you have one)
    playNotificationSoundFromFile() {
        const settings = this.getSettings();

        if (!settings.notifications?.soundAlerts) {
            return;
        }

        try {
            const audio = new Audio('../../assets/sounds/NOTIF.mp3');
            audio.volume = 1;
            audio.play().catch(err => {
                console.warn('Could not play notification sound:', err);
                // Fallback to generated sound
                this.playNotificationSound();
            });
        } catch (error) {
            console.error('Error playing notification sound from file:', error);
            // Fallback to generated sound
            this.playNotificationSound();
        }
    }

    // Show browser notification
    async showNotification(title, options = {}) {
        const settings = this.getSettings();

        if (!settings.notifications?.pushNotifications) {
            return; // Push notifications disabled
        }

        // Request permission if not granted
        const hasPermission = await this.requestPermission();

        if (!hasPermission) {
            console.warn('Notification permission not granted');
            return;
        }

        // Default options
        const defaultOptions = {
            icon: '../../assets/images/logo.png',
            badge: '../../assets/images/badge.png',
            vibrate: [200, 100, 200],
            requireInteraction: false,
            ...options
        };

        try {
            const notification = new Notification(title, defaultOptions);

            // Handle notification click
            notification.onclick = function (event) {
                event.preventDefault();
                window.focus();
                notification.close();

                // Navigate to relevant page if URL provided
                if (options.url) {
                    window.location.href = options.url;
                }
            };

            // Auto close after 5 seconds
            setTimeout(() => {
                notification.close();
            }, 5000);

            // Play sound if enabled
            this.playNotificationSound();

        } catch (error) {
            console.error('Error showing notification:', error);
        }
    }

    // Notify about task assignment
    notifyTaskAssignment(taskTitle, assignedBy) {
        this.showNotification('New Task Assigned', {
            body: `${assignedBy} assigned you to "${taskTitle}"`,
            icon: '../../assets/images/task-icon.png',
            tag: 'task-assignment',
            url: 'tasks.html'
        });
    }

    // Notify about project update
    notifyProjectUpdate(projectName, updateType) {
        this.showNotification('Project Updated', {
            body: `${projectName} - ${updateType}`,
            icon: '../../assets/images/project-icon.png',
            tag: 'project-update',
            url: 'projects.html'
        });
    }

    // Notify about mention
    notifyMention(userName, context) {
        this.showNotification('You were mentioned', {
            body: `${userName} mentioned you: "${context}"`,
            icon: '../../assets/images/mention-icon.png',
            tag: 'mention',
            url: 'activity.html'
        });
    }

    // Notify about deadline
    notifyDeadline(taskTitle, hoursLeft) {
        this.showNotification('Deadline Approaching', {
            body: `"${taskTitle}" is due in ${hoursLeft} hours`,
            icon: '../../assets/images/deadline-icon.png',
            tag: 'deadline',
            requireInteraction: true,
            url: 'tasks.html'
        });
    }

    // Generic notification
    notify(title, message, options = {}) {
        this.showNotification(title, {
            body: message,
            ...options
        });
    }
}

// Create global notification manager instance
const notificationManager = new NotificationManager();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotificationManager;
}
