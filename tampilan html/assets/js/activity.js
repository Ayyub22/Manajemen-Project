// Activity Page JavaScript

// Avatar colors for different users
const avatarColors = ['red', 'blue', 'yellow', 'green', 'purple', 'pink', 'indigo', 'orange', 'teal', 'cyan'];

// Get avatar color based on user ID
function getAvatarColor(userId) {
    return avatarColors[userId % avatarColors.length];
}

// Format activity description based on action type
function formatActivityDescription(activity) {
    const action = activity.action;
    const subjectType = activity.subject_type;
    const userName = activity.user ? activity.user.name : 'Unknown';

    let description = activity.description;

    // Add links and formatting based on action type
    if (action === 'created') {
        if (subjectType.includes('Task')) {
            description = `Created new task <a href="task-detail.html?id=${activity.subject_id}">${activity.description}</a>`;
        } else if (subjectType.includes('Bug')) {
            description = `Reported bug <a href="bugs.html?id=${activity.subject_id}">${activity.description}</a>`;
        } else if (subjectType.includes('Workspace')) {
            description = `Created new workspace <a href="boards.html?workspace=${activity.subject_id}">${activity.description}</a>`;
        }
    } else if (action === 'commented') {
        description = `Commented: "${activity.description}" on <a href="task-detail.html?id=${activity.subject_id}">task</a>`;
    } else if (action === 'assigned') {
        description = `Assigned <a href="task-detail.html?id=${activity.subject_id}">task</a> to someone`;
    } else if (action === 'completed') {
        description = `Completed <a href="task-detail.html?id=${activity.subject_id}">task</a>`;
    } else if (action === 'updated') {
        description = `Updated ${activity.description}`;
    }

    return description;
}

// Format relative time
function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

    // Format as date if older than 7 days
    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Load activities from API
async function loadActivities(filter = '') {
    const tableBody = document.getElementById('activityTableBody');

    if (!tableBody) return;

    try {
        // Show loading state
        tableBody.innerHTML = `
            <tr>
                <td colspan="3" class="activity-empty">
                    <p>Loading activities...</p>
                </td>
            </tr>
        `;

        // Fetch activities from API
        const response = await apiGetActivities();

        if (!response.success || !response.data) {
            throw new Error('Failed to load activities');
        }

        let activities = response.data;

        // Filter activities if search term provided
        if (filter) {
            const searchTerm = filter.toLowerCase();
            activities = activities.filter(activity => {
                const userName = activity.user ? activity.user.name.toLowerCase() : '';
                const description = activity.description.toLowerCase();
                return userName.includes(searchTerm) || description.includes(searchTerm);
            });
        }

        // Clear table
        tableBody.innerHTML = '';

        if (activities.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="3" class="activity-empty">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                        </svg>
                        <h3>No activities found</h3>
                        <p>${filter ? 'Try adjusting your search' : 'Activities will appear here when users interact with tasks and workspaces'}</p>
                    </td>
                </tr>
            `;
            return;
        }

        // Populate table with activities
        activities.forEach(activity => {
            const user = activity.user || { name: 'Unknown', id: 0 };
            const userName = user.name;
            const userInitial = userName.charAt(0).toUpperCase();
            const avatarColor = getAvatarColor(user.id);
            const description = formatActivityDescription(activity);
            const time = formatRelativeTime(activity.created_at);

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <div class="activity-user">
                        <div class="activity-avatar ${avatarColor}">
                            ${userInitial}
                        </div>
                        <span class="activity-user-name">${userName}</span>
                    </div>
                </td>
                <td>
                    <div class="activity-description">${description}</div>
                </td>
                <td>
                    <div class="activity-time">${time}</div>
                </td>
            `;
            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error('Error loading activities:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="3" class="activity-empty">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                        <line x1="12" y1="9" x2="12" y2="13"/>
                        <line x1="12" y1="17" x2="12.01" y2="17"/>
                    </svg>
                    <h3>Failed to load activities</h3>
                    <p>Please try refreshing the page</p>
                </td>
            </tr>
        `;
    }
}

// Search functionality
const searchInput = document.getElementById('activitySearch');
if (searchInput) {
    searchInput.addEventListener('input', function (e) {
        loadActivities(e.target.value);
    });
}

// Load activities on page load
document.addEventListener('DOMContentLoaded', function () {
    loadActivities();
});
