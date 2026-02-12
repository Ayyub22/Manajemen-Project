/**
 * Internationalization (i18n) Library
 * Handles language switching and text translation
 */

const translations = {
    'en': {
        // Sidebar
        'nav_dashboard': 'Dashboard',
        'nav_activity': 'Activity',
        'nav_bugs': 'Bug Tracker',
        'nav_boards': 'Boards',
        'nav_members': 'Members',
        'nav_settings': 'Settings',
        'nav_workspace': 'WORKSPACE',

        // Header
        'header_settings': 'Settings',
        'header_subtitle': 'Manage your application preferences and configurations',

        // Tabs
        'tab_notifications': 'Notifications',
        'tab_appearance': 'Appearance',
        'tab_privacy': 'Privacy & Security',
        'tab_preferences': 'Preferences',

        // Notifications Tab
        'notif_title': 'Notification Settings',
        'notif_desc': 'Choose what notifications you want to receive',
        'notif_email_title': 'Email Notifications',
        'notif_task_assign': 'Task Assignments',
        'notif_task_assign_desc': "Receive email when you're assigned to a task",
        'notif_proj_update': 'Project Updates',
        'notif_proj_update_desc': 'Get notified about project status changes',
        'notif_mention': 'Comments & Mentions',
        'notif_mention_desc': 'Receive notifications when someone mentions you',
        'notif_push_title': 'Push Notifications',
        'notif_browser': 'Browser Notifications',
        'notif_browser_desc': 'Show desktop notifications for important updates',
        'notif_sound': 'Sound Alerts',
        'notif_sound_desc': 'Play sound when receiving notifications',
        'notif_test': 'Test Notifications',
        'notif_test_desc': 'Test your notification settings',
        'btn_test_sound': 'Test Sound',
        'btn_test_notif': 'Test Notification',
        'btn_save': 'Save Changes',

        // Appearance Tab
        'appear_title': 'Appearance Settings',
        'appear_desc': 'Customize how the application looks',
        'appear_theme': 'Theme',
        'theme_light': 'Light',
        'theme_dark': 'Dark',
        'theme_auto': 'Auto',
        'appear_display': 'Display',
        'appear_compact': 'Compact Mode',
        'appear_compact_desc': 'Reduce spacing for a more compact layout',
        'appear_anim': 'Show Animations',
        'appear_anim_desc': 'Enable smooth transitions and animations',

        // Privacy Tab
        'privacy_title': 'Privacy & Security',
        'privacy_desc': 'Control your privacy and security settings',
        'privacy_section': 'Privacy',
        'privacy_visible': 'Profile Visibility',
        'privacy_visible_desc': 'Allow others to view your profile',
        'privacy_status': 'Activity Status',
        'privacy_status_desc': "Show when you're online",
        'security_section': 'Security',
        'security_2fa': 'Two-Factor Authentication',
        'security_2fa_desc': 'Add an extra layer of security to your account',
        'btn_enable_2fa': 'Enable 2FA',
        'security_sessions': 'Active Sessions',
        'security_sessions_desc': 'Manage your active login sessions',
        'btn_view_sessions': 'View Sessions',

        // Preferences Tab
        'pref_title': 'Preferences',
        'pref_desc': 'Customize your workflow preferences',
        'pref_general': 'General',
        'pref_lang': 'Language',
        'pref_lang_desc': 'Choose your preferred language',
        'pref_timezone': 'Timezone',
        'pref_timezone_desc': 'Set your local timezone',
        'pref_dashboard': 'Dashboard',
        'pref_view': 'Default View',
        'pref_view_desc': 'Choose your default dashboard view',
        'view_grid': 'Grid View',
        'view_list': 'List View',
        'pref_refresh': 'Auto-refresh',
        'pref_refresh_desc': 'Automatically refresh dashboard data',
        // Dashboard
        'dash_search_placeholder': 'Search project, task, or user...',
        'dash_welcome': 'Welcome',
        'dash_greet_morning': 'Good Morning',
        'dash_greet_afternoon': 'Good Afternoon',
        'dash_greet_evening': 'Good Evening',
        'dash_task_0': 'Great job! You have no pending tasks. Keep up the good work!',
        'dash_task_1': "You have 1 task to do. Let's get it done!",
        'dash_task_many': "You have {count} tasks to do. It's a bit of work for today! So let's do the best.",
        'dash_boards': 'Boards',
        'dash_progress': 'Progress',
        'dash_progress_board': 'Board',
        'dash_progress_status': 'Status',
        'dash_time': 'Time',
        'dash_priority': 'Priority Boards',
        'dash_add_priority': 'Add Priority',
        'dash_priority_empty': 'No priority projects yet',
        'dash_priority_start': 'Click "Add Priority" to get started',
        'dash_priority_all_added': 'All projects are already prioritized!',
        'dash_reminder': 'Reminder',
        'dash_reminder_empty': 'No upcoming deadlines',
        'dash_due_today': 'Due today',
        'dash_days_left': '{days} days left',
        'dash_days_left': '{days} days left',
        'dash_1_day_left': '1 day left',

        // Boards Page
        'page_boards_title': 'Boards',
        'boards_guest': 'Guest Workspaces',
        'boards_search_placeholder': 'Search boards',
        'boards_yours': 'Your Workspaces',
        'boards_empty_title': 'No boards found',
        'boards_empty_desc': 'Try adjusting your search',
        'boards_create_new': 'Create New Board',
        'modal_create_board_title': 'Create New Board',
        'modal_edit_board_title': 'Edit Board',
        'modal_board_name': 'Board Name *',
        'modal_board_name_placeholder': 'Enter board name',
        'modal_board_desc': 'Description',
        'modal_board_desc_placeholder': 'Enter board description (optional)',
        'btn_cancel': 'Cancel',
        'btn_create_board': 'Create Board',
        'btn_update_board': 'Update Board',
        'alert_enter_board_name': 'Please enter a board name!',
        'alert_board_not_found': 'Board not found!',
        'msg_board_updated': 'Board "{name}" updated successfully!',
        'msg_board_created': 'Board "{name}" created successfully!',
        'confirm_delete_board': 'Are you sure you want to delete "{name}"?\n\nThis action cannot be undone.',
        'msg_board_deleted': 'Board "{name}" deleted successfully!',

        // Activity Page
        'page_activity_title': 'Activity',
        'activity_subtitle': 'Activities are displayed here for 30 days.',
        'activity_search_placeholder': 'Search Activity',
        'table_user': 'User',
        'table_description': 'Description',
        'table_time': 'Time',
        'activity_empty_title': 'No activities found',
        'activity_empty_desc': 'Try adjusting your search to find what you\'re looking for.',
        'confirm_logout': 'Are you sure you want to logout?',

        // Bug Tracker Page
        'page_bugs_title': 'Bug Tracker',
        'bugs_subtitle': 'Report and track bug on your project.',
        'btn_report_bug': 'Report Bug',
        'stat_open': 'Open bugs',
        'stat_inprogress': 'In Progress',
        'stat_resolved': 'Resolved',
        'modal_report_bug_title': 'Report Bug',
        'modal_edit_bug_title': 'Edit Bug',
        'label_project': 'Project',
        'label_related_task': 'Related Task (Optional)',
        'label_bug_title': 'Bug Title',
        'label_bug_desc': 'Description',
        'label_status': 'Status',
        'placeholder_bug_title': 'Enter bug title',
        'placeholder_bug_desc': 'Enter bug description',
        'status_open': 'Open',
        'status_progress': 'On Progress',
        'status_resolved': 'Resolved',
        'btn_submit': 'Submit',
        'alert_fill_required': 'Please fill in all required fields',
        'confirm_delete_bug': 'Are you sure you want to delete this bug?',

        // Profile Page
        'page_profile_title': 'My Profile',
        'profile_subtitle': 'Manage your personal information and preferences',
        'label_personal_info': 'Personal Information',
        'btn_edit': 'Edit',
        'label_fullname': 'Full Name',
        'label_username': 'Username',
        'label_email': 'Email Address',
        'label_phone': 'Phone Number',
        'placeholder_phone': 'Not set',
        'btn_save_changes': 'Save Changes',
        'label_account_info': 'Account Information',
        'label_role': 'Role',
        'label_member_since': 'Member Since',
        'label_last_login': 'Last Login',
        'label_account_status': 'Account Status',
        'status_active': 'Active',
        'label_activity_stats': 'Activity Statistics',
        'stat_projects': 'Projects',
        'stat_tasks': 'Tasks',
        'stat_completion': 'Completion',
        'label_change_password': 'Change Password',
        'label_current_password': 'Current Password',
        'label_new_password': 'New Password',
        'label_confirm_password': 'Confirm New Password',
        'placeholder_current_password': 'Enter current password',
        'placeholder_new_password': 'Enter new password',
        'placeholder_confirm_password': 'Confirm new password',
        'btn_update_password': 'Update Password',
        'alert_fullname_required': 'Full name is required!',
        'alert_email_required': 'Valid email is required!',
        'alert_profile_updated': 'Profile updated successfully!',
        'alert_password_required': 'All password fields are required!',
        'alert_password_incorrect': 'Current password is incorrect!',
        'alert_password_min_length': 'New password must be at least 6 characters!',
        'alert_password_mismatch': 'New passwords do not match!',
        'alert_password_changed': 'Password changed successfully!',
        'alert_avatar_soon': 'Avatar upload feature coming soon!',

        // Members Page
        'page_members_title': 'Members',
        'select_workspace': 'Select Workspace',
        'status_private': 'Private',
        'members_count_title': 'Workspace Members ({count})',
        'members_desc': 'Workspace members can access all visible boards and create new boards within the workspace.',
        'btn_invite': 'Invite with link',
        'members_empty_title': 'No members found',
        'members_empty_desc': 'Invite members to collaborate on this workspace',
        'role_admin': 'Admin',
        'role_member': 'Member',
        'btn_edit_member': 'Edit member',
        'btn_remove_member': 'Remove member',
        'alert_edit_member': 'Edit member: {name}\n(Feature coming soon)',
        'confirm_remove_member': 'Are you sure you want to remove {name} from this workspace?',
        'alert_invite_soon': 'Invite link functionality coming soon!',

        // Common
        'menu_profile': 'My Profile',
        'menu_logout': 'Logout',
        'common_todo': 'To Do',
        'common_inprogress': 'In Progress',
        'common_planning': 'Planning',
        'common_done': 'Done',
        'common_completed': 'Completed',
        'notif_mark_read': 'Mark all as read',
        'notif_view_all': 'View all notifications',
        'modal_priority_title': 'Add Priority Board',
        'modal_priority_desc': 'Select a board to prioritize for quick access:',

        // Tasks Page
        'page_tasks_title': 'Task Board',
        'tasks_subtitle': 'Manage and track all your tasks',
        'filter_all_projects': 'All Projects',
        'btn_new_task': 'New Task',
        'col_todo': 'To Do',
        'col_inprogress': 'In Progress',
        'col_done': 'Done',
        'task_empty_state': 'No tasks',
        'task_empty_desc': 'There are no tasks in this list',
        'label_task_title': 'Task Title *',
        'placeholder_task_title': 'Enter task title',
        'label_description': 'Description *',
        'placeholder_description': 'Enter task description',
        'label_assign_to': 'Assign To *',
        'label_priority': 'Priority *',
        'label_deadline': 'Deadline *',
        'btn_create_task': 'Create Task',
        'modal_new_task_title': 'New Task',
        'modal_edit_task_title': 'Edit Task',
        'btn_update_task': 'Update Task',
        'msg_task_moved': 'Task moved to {status}!',
        'msg_task_deleted': 'Task deleted successfully!',
        'msg_task_updated': 'Task updated successfully!',
        'msg_task_created': 'Task created successfully!',
        'confirm_delete_task': 'Are you sure you want to delete this task?',

        // Project Detail
        'page_project_detail_title': 'Project Detail',
        'widget_time': 'Time',
        'widget_priority': 'Priority',
        'btn_add_priority': 'Add Priority',
        'widget_reminder': 'Reminder',
        'activity_empty': 'No activities yet',
        'activity_task_created': '{user} posted new task: {task}',
        'reminder_empty': 'No upcoming reminders',
        'reminder_meta': '1 Task - {days} Days Left',
        'msg_priority_exists': 'This project is already in your priority list!',
        'btn_priority_added': '✓ Added to Priority',
        'msg_priority_success': 'Project added to priority list successfully!',
        'btn_priority_exists': '✓ In Priority List',
        'item_details': 'Details',
        'item_actions': 'Actions',

        // Task Detail
        'page_task_detail_title': 'Task Detail',
        'section_your_file': 'Your File',
        'btn_add_file_optional': 'Add File (Optional)',
        'section_submitted': 'Submitted',
        'btn_add_comment': 'Add Comment',
        'placeholder_comment': 'Write your comment...',
        'btn_post': 'Post',
        'modal_add_task': 'Add Task',
        'msg_upload_file_required': 'Please upload at least one file before submitting.',
        'msg_task_submitted': 'Task submitted successfully!',
        'confirm_submit_task': 'Are you sure you want to submit this task? The status will be changed to "Completed".',
        'msg_submit_success': 'Task submitted successfully! Status changed to "Completed".',
        'comment_empty': 'No comments yet. Be the first to comment!',
        'alert_write_comment': 'Please write a comment!',
        'confirm_delete_attachment': 'Are you sure you want to delete this attachment?',
        'msg_file_too_large': 'File "{name}" is too large. Maximum size is 5MB.',
        'section_attachments': 'Attachments',
        'btn_upload_file': 'Upload File',
        'section_comments': 'Comments & Activity',
        'btn_delete_task': 'Delete Task',
        'btn_edit_task': 'Edit Task',
        'status_todo': 'To Do',
        'alert_project_not_found': 'Project not found!',
        'alert_task_id_not_found': 'Task ID not found!',
        'alert_task_not_found': 'Task not found!',
        'msg_notif_perm_denied': 'Notification permission denied. Please enable it in your browser settings.',
        'msg_notif_perm_blocked': 'Notification permission is blocked. Please enable it in your browser settings.',
        'msg_notif_saved': 'Notification settings saved successfully!',
        'msg_appear_saved': 'Appearance settings saved successfully!',
        'msg_privacy_saved': 'Privacy settings saved successfully!',
        'msg_pref_saved': 'Preferences saved successfully!',
        'msg_sound_played': 'Sound alert played!',
        'notif_settings_saved_title': 'Settings Saved!',
        'notif_settings_saved_desc': 'Your notification preferences have been updated.',
        'time_just_now': 'Just now',
        'time_mins_ago': '{mins} mins ago',
        'time_hours_ago': '{hours} hours ago',
        'time_days_ago': '{days} days ago',
        'priority_low': 'Low',
        'priority_medium': 'Medium',
        'priority_high': 'High',
        'status_planning': 'Planning',
        'status_closed': 'Closed',
    },
    'id': {
        // Sidebar
        'nav_dashboard': 'Dashboard',
        'nav_activity': 'Aktivitas',
        'nav_bugs': 'Pelacak Bug',
        'nav_boards': 'Papan',
        'nav_members': 'Anggota',
        'nav_settings': 'Pengaturan',
        'nav_workspace': 'WORKSPACE',

        // Header
        'header_settings': 'Pengaturan',
        'header_subtitle': 'Kelola preferensi dan konfigurasi aplikasi Anda',

        // Tabs
        'tab_notifications': 'Notifikasi',
        'tab_appearance': 'Tampilan',
        'tab_privacy': 'Privasi & Keamanan',
        'tab_preferences': 'Preferensi',

        // Notifications Tab
        'notif_title': 'Pengaturan Notifikasi',
        'notif_desc': 'Pilih notifikasi apa yang ingin Anda terima',
        'notif_email_title': 'Notifikasi Email',
        'notif_task_assign': 'Penugasan Tugas',
        'notif_task_assign_desc': 'Terima email saat Anda ditugaskan ke tugas',
        'notif_proj_update': 'Pembaruan Proyek',
        'notif_proj_update_desc': 'Dapatkan notifikasi tentang perubahan status proyek',
        'notif_mention': 'Komentar & Sebutan',
        'notif_mention_desc': 'Terima notifikasi saat seseorang menyebut Anda',
        'notif_push_title': 'Notifikasi Push',
        'notif_browser': 'Notifikasi Browser',
        'notif_browser_desc': 'Tampilkan notifikasi desktop untuk pembaruan penting',
        'notif_sound': 'Peringatan Suara',
        'notif_sound_desc': 'Putar suara saat menerima notifikasi',
        'notif_test': 'Uji Notifikasi',
        'notif_test_desc': 'Uji pengaturan notifikasi Anda',
        'btn_test_sound': 'Uji Suara',
        'btn_test_notif': 'Uji Notifikasi',
        'btn_save': 'Simpan Perubahan',

        // Appearance Tab
        'appear_title': 'Pengaturan Tampilan',
        'appear_desc': 'Sesuaikan tampilan aplikasi',
        'appear_theme': 'Tema',
        'theme_light': 'Terang',
        'theme_dark': 'Gelap',
        'theme_auto': 'Otomatis',
        'appear_display': 'Tampilan',
        'appear_compact': 'Mode Ringkas',
        'appear_compact_desc': 'Kurangi spasi untuk tata letak yang lebih padat',
        'appear_anim': 'Tampilkan Animasi',
        'appear_anim_desc': 'Aktifkan transisi dan animasi yang halus',

        // Privacy Tab
        'privacy_title': 'Privasi & Keamanan',
        'privacy_desc': 'Kontrol pengaturan privasi dan keamanan Anda',
        'privacy_section': 'Privasi',
        'privacy_visible': 'Visibilitas Profil',
        'privacy_visible_desc': 'Izinkan orang lain melihat profil Anda',
        'privacy_status': 'Status Aktivitas',
        'privacy_status_desc': 'Tampilkan saat Anda online',
        'security_section': 'Keamanan',
        'security_2fa': 'Autentikasi Dua Faktor',
        'security_2fa_desc': 'Tambahkan lapisan keamanan ekstra ke akun Anda',
        'btn_enable_2fa': 'Aktifkan 2FA',
        'security_sessions': 'Sesi Aktif',
        'security_sessions_desc': 'Kelola sesi login aktif Anda',
        'btn_view_sessions': 'Lihat Sesi',

        // Preferences Tab
        'pref_title': 'Preferensi',
        'pref_desc': 'Sesuaikan preferensi alur kerja Anda',
        'pref_general': 'Umum',
        'pref_lang': 'Bahasa',
        'pref_lang_desc': 'Pilih bahasa pilihan Anda',
        'pref_timezone': 'Zona Waktu',
        'pref_timezone_desc': 'Atur zona waktu lokal Anda',
        'pref_dashboard': 'Dashboard',
        'pref_view': 'Tampilan Default',
        'pref_view_desc': 'Pilih tampilan dashboard default Anda',
        'view_grid': 'Tampilan Grid',
        'view_list': 'Tampilan List',
        'pref_refresh': 'Segarkan Otomatis',
        'pref_refresh_desc': 'Segarkan data dashboard secara otomatis',

        // Dashboard
        'dash_search_placeholder': 'Cari project, task, atau user...',
        'dash_welcome': 'Selamat Datang',
        'dash_greet_morning': 'Selamat Pagi',
        'dash_greet_afternoon': 'Selamat Siang',
        'dash_greet_evening': 'Selamat Malam',
        'dash_task_0': 'Kerja bagus! Anda tidak memiliki tugas pending. Semangat!',
        'dash_task_1': "Anda memiliki 1 tugas. Ayo selesaikan!",
        'dash_task_many': "Anda memiliki {count} tugas. Cukup banyak untuk hari ini! Ayo lakukan yang terbaik.",
        'dash_boards': 'Papan',
        'dash_progress': 'Progres',
        'dash_progress_board': 'Papan',
        'dash_progress_status': 'Status',
        'dash_time': 'Waktu',
        'dash_priority': 'Papan Prioritas',
        'dash_add_priority': 'Tambah Prioritas',
        'dash_priority_empty': 'Belum ada papan prioritas',
        'dash_priority_start': 'Klik "Tambah Prioritas" untuk memulai',
        'dash_priority_all_added': 'Semua papan sudah diprioritaskan!',
        'dash_reminder': 'Pengingat',
        'dash_reminder_empty': 'Tidak ada tenggat waktu',
        'dash_due_today': 'Tenggat hari ini',
        'dash_days_left': '{days} hari lagi',
        'dash_1_day_left': '1 hari lagi',

        // Boards Page
        'page_boards_title': 'Papan',
        'boards_guest': 'Ruang Kerja Tamu',
        'boards_search_placeholder': 'Cari papan',
        'boards_yours': 'Ruang Kerja Anda',
        'boards_empty_title': 'Tidak ada papan ditemukan',
        'boards_empty_desc': 'Coba sesuaikan pencarian Anda',
        'boards_create_new': 'Buat Papan Baru',
        'modal_create_board_title': 'Buat Papan Baru',
        'modal_edit_board_title': 'Edit Papan',
        'modal_board_name': 'Nama Papan *',
        'modal_board_name_placeholder': 'Masukkan nama papan',
        'modal_board_desc': 'Deskripsi',
        'modal_board_desc_placeholder': 'Masukkan deskripsi papan (opsional)',
        'btn_cancel': 'Batal',
        'btn_create_board': 'Buat Papan',
        'btn_update_board': 'Perbarui Papan',
        'alert_board_not_found': 'Papan tidak ditemukan!',
        'msg_board_updated': 'Papan "{name}" berhasil diperbarui!',
        'msg_board_created': 'Papan "{name}" berhasil dibuat!',
        'confirm_delete_board': 'Apakah Anda yakin ingin menghapus "{name}"?\n\nTindakan ini tidak dapat dibatalkan.',
        'msg_board_deleted': 'Papan "{name}" berhasil dihapus!',

        // Activity Page
        'page_activity_title': 'Aktivitas',
        'activity_subtitle': 'Aktivitas ditampilkan di sini selama 30 hari.',
        'activity_search_placeholder': 'Cari Aktivitas',
        'table_user': 'Pengguna',
        'table_description': 'Deskripsi',
        'table_time': 'Waktu',
        'activity_empty_title': 'Tidak ada aktivitas ditemukan',
        'activity_empty_desc': 'Coba sesuaikan pencarian Anda untuk menemukan apa yang Anda cari.',
        'confirm_logout': 'Apakah Anda yakin ingin keluar?',

        // Bug Tracker Page
        'page_bugs_title': 'Pelacak Bug',
        'bugs_subtitle': 'Laporkan dan lacak bug di proyek Anda.',
        'btn_report_bug': 'Laporkan Bug',
        'stat_open': 'Bug Terbuka',
        'stat_inprogress': 'Sedang Berjalan',
        'stat_resolved': 'Diselesaikan',
        'modal_report_bug_title': 'Laporkan Bug',
        'modal_edit_bug_title': 'Edit Bug',
        'label_project': 'Proyek',
        'label_related_task': 'Tugas Terkait (Opsional)',
        'label_bug_title': 'Judul Bug',
        'label_bug_desc': 'Deskripsi',
        'label_status': 'Status',
        'placeholder_bug_title': 'Masukkan judul bug',
        'placeholder_bug_desc': 'Masukkan deskripsi bug',
        'status_open': 'Terbuka',
        'status_progress': 'Sedang Berjalan',
        'status_resolved': 'Diselesaikan',
        'btn_submit': 'Kirim',
        'alert_fill_required': 'Mohon isi semua bidang yang wajib diisi',
        'confirm_delete_bug': 'Apakah Anda yakin ingin menghapus bug ini?',

        // Profile Page
        'page_profile_title': 'Profil Saya',
        'profile_subtitle': 'Kelola informasi pribadi dan preferensi Anda',
        'label_personal_info': 'Informasi Pribadi',
        'btn_edit': 'Edit',
        'label_fullname': 'Nama Lengkap',
        'label_username': 'Nama Pengguna',
        'label_email': 'Alamat Email',
        'label_phone': 'Nomor Telepon',
        'placeholder_phone': 'Belum diatur',
        'btn_save_changes': 'Simpan Perubahan',
        'label_account_info': 'Informasi Akun',
        'label_role': 'Peran',
        'label_member_since': 'Anggota Sejak',
        'label_last_login': 'Terakhir Masuk',
        'label_account_status': 'Status Akun',
        'status_active': 'Aktif',
        'label_activity_stats': 'Statistik Aktivitas',
        'stat_projects': 'Proyek',
        'stat_tasks': 'Tugas',
        'stat_completion': 'Penyelesaian',
        'label_change_password': 'Ubah Kata Sandi',
        'label_current_password': 'Kata Sandi Saat Ini',
        'label_new_password': 'Kata Sandi Baru',
        'label_confirm_password': 'Konfirmasi Kata Sandi Baru',
        'placeholder_current_password': 'Masukkan kata sandi saat ini',
        'placeholder_new_password': 'Masukkan kata sandi baru',
        'placeholder_confirm_password': 'Konfirmasi kata sandi baru',
        'btn_update_password': 'Perbarui Kata Sandi',
        'alert_fullname_required': 'Nama lengkap wajib diisi!',
        'alert_email_required': 'Email yang valid wajib diisi!',
        'alert_profile_updated': 'Profil berhasil diperbarui!',
        'alert_password_required': 'Semua bidang kata sandi wajib diisi!',
        'alert_password_incorrect': 'Kata sandi saat ini salah!',
        'alert_password_min_length': 'Kata sandi baru minimal 6 karakter!',
        'alert_password_mismatch': 'Kata sandi baru tidak cocok!',
        'alert_password_changed': 'Kata sandi berhasil diubah!',
        'alert_avatar_soon': 'Fitur unggah avatar akan segera hadir!',

        // Members Page
        'page_members_title': 'Anggota',
        'select_workspace': 'Pilih Ruang Kerja',
        'status_private': 'Pribadi',
        'members_count_title': 'Anggota Ruang Kerja ({count})',
        'members_desc': 'Anggota ruang kerja dapat mengakses semua papan yang terlihat dan membuat papan baru dalam ruang kerja.',
        'btn_invite': 'Undang dengan tautan',
        'members_empty_title': 'Tidak ada anggota ditemukan',
        'members_empty_desc': 'Undang anggota untuk berkolaborasi di ruang kerja ini',
        'role_admin': 'Admin',
        'role_member': 'Anggota',
        'btn_edit_member': 'Edit anggota',
        'btn_remove_member': 'Hapus anggota',
        'alert_edit_member': 'Edit anggota: {name}\n(Fitur akan segera hadir)',
        'confirm_remove_member': 'Apakah Anda yakin ingin menghapus {name} dari ruang kerja ini?',
        'alert_invite_soon': 'Fungsi tautan undang akan segera hadir!',

        // Common
        'menu_profile': 'Profil Saya',
        'menu_logout': 'Keluar',
        'common_todo': 'Akan Dikerjakan',
        'common_inprogress': 'Sedang Dikerjakan',
        'common_planning': 'Perencanaan',
        'common_done': 'Selesai',
        'common_completed': 'Selesai',
        'notif_mark_read': 'Tandai semua dibaca',
        'notif_view_all': 'Lihat semua notifikasi',
        'modal_priority_title': 'Tambah Papan Prioritas',
        'modal_priority_desc': 'Pilih papan untuk diprioritaskan agar akses lebih cepat:',

        // Tasks Page
        'page_tasks_title': 'Papan Tugas',
        'tasks_subtitle': 'Kelola dan lacak semua tugas Anda',
        'filter_all_projects': 'Semua Proyek',
        'btn_new_task': 'Tugas Baru',
        'col_todo': 'Akan Dilakukan',
        'col_inprogress': 'Sedang Berjalan',
        'col_done': 'Selesai',
        'task_empty_state': 'Tidak ada tugas',
        'task_empty_desc': 'Tidak ada tugas dalam daftar ini',
        'label_task_title': 'Judul Tugas *',
        'placeholder_task_title': 'Masukkan judul tugas',
        'label_description': 'Deskripsi *',
        'placeholder_description': 'Masukkan deskripsi tugas',
        'label_assign_to': 'Tugaskan Ke *',
        'label_priority': 'Prioritas *',
        'label_deadline': 'Tenggat Waktu *',
        'btn_create_task': 'Buat Tugas',
        'modal_new_task_title': 'Tugas Baru',
        'modal_edit_task_title': 'Edit Tugas',
        'btn_update_task': 'Perbarui Tugas',
        'msg_task_moved': 'Tugas dipindahkan ke {status}!',
        'msg_task_deleted': 'Tugas berhasil dihapus!',
        'msg_task_updated': 'Tugas berhasil diperbarui!',
        'msg_task_created': 'Tugas berhasil dibuat!',
        'confirm_delete_task': 'Apakah Anda yakin ingin menghapus tugas ini?',

        // Project Detail
        'page_project_detail_title': 'Detail Proyek',
        'widget_time': 'Waktu',
        'widget_priority': 'Prioritas',
        'btn_add_priority': 'Tambah Prioritas',
        'widget_reminder': 'Pengingat',
        'activity_empty': 'Belum ada aktivitas',
        'activity_task_created': '{user} membuat tugas baru: {task}',
        'reminder_empty': 'Tidak ada pengingat',
        'reminder_meta': '1 Tugas - Tersisa {days} Hari',
        'msg_priority_exists': 'Proyek ini sudah ada di daftar prioritas Anda!',
        'btn_priority_added': '✓ Ditambahkan ke Prioritas',
        'msg_priority_success': 'Proyek berhasil ditambahkan ke daftar prioritas!',
        'btn_priority_exists': '✓ Dalam Daftar Prioritas',
        'item_details': 'Detail',
        'item_actions': 'Aksi',

        // Task Detail
        'page_task_detail_title': 'Detail Tugas',
        'section_your_file': 'File Anda',
        'btn_add_file_optional': 'Tambah File (Opsional)',
        'section_submitted': 'Terkirim',
        'btn_add_comment': 'Tambah Komentar',
        'placeholder_comment': 'Tulis komentar Anda...',
        'btn_post': 'Kirim',
        'modal_add_task': 'Tambah Tugas',
        'msg_upload_file_required': 'Harap unggah setidaknya satu file sebelum mengirim.',
        'msg_task_submitted': 'Tugas berhasil dikirim!',
        'confirm_submit_task': 'Apakah Anda yakin ingin mengirim tugas ini? Status akan diubah menjadi "Selesai".',
        'msg_submit_success': 'Tugas berhasil dikirim! Status diubah menjadi "Selesai".',
        'comment_empty': 'Belum ada komentar. Jadilah yang pertama berkomentar!',
        'alert_write_comment': 'Silakan tulis komentar!',
        'confirm_delete_attachment': 'Apakah Anda yakin ingin menghapus lampiran ini?',
        'msg_file_too_large': 'File "{name}" terlalu besar. Ukuran maksimum adalah 5MB.',
        'section_attachments': 'Lampiran',
        'btn_upload_file': 'Unggah File',
        'section_comments': 'Komentar & Aktivitas',
        'btn_delete_task': 'Hapus Tugas',
        'btn_edit_task': 'Edit Tugas',
        'status_todo': 'Akan Dilakukan',
        'alert_project_not_found': 'Proyek tidak ditemukan!',
        'alert_task_id_not_found': 'ID Tugas tidak ditemukan!',
        'alert_task_not_found': 'Tugas tidak ditemukan!',
        'msg_notif_perm_denied': 'Izin notifikasi ditolak. Harap aktifkan di pengaturan browser Anda.',
        'msg_notif_perm_blocked': 'Izin notifikasi diblokir. Harap aktifkan di pengaturan browser Anda.',
        'msg_notif_saved': 'Pengaturan notifikasi berhasil disimpan!',
        'msg_appear_saved': 'Pengaturan tampilan berhasil disimpan!',
        'msg_privacy_saved': 'Pengaturan privasi berhasil disimpan!',
        'msg_pref_saved': 'Preferensi berhasil disimpan!',
        'msg_sound_played': 'Peringatan suara diputar!',
        'notif_settings_saved_title': 'Pengaturan Disimpan!',
        'notif_settings_saved_desc': 'Preferensi notifikasi Anda telah diperbarui.',
        'time_just_now': 'Baru saja',
        'time_mins_ago': '{mins} menit yang lalu',
        'time_hours_ago': '{hours} jam yang lalu',
        'time_days_ago': '{days} hari yang lalu',
        'priority_low': 'Rendah',
        'priority_medium': 'Menengah',
        'priority_high': 'Tinggi',
        'status_planning': 'Perencanaan',
        'status_closed': 'Ditutup',
    }
};

class I18n {
    constructor() {
        this.currentLang = 'id'; // Default language
        this.init();
    }

    init() {
        // Try to get language from localStorage
        const savedLang = localStorage.getItem('appLanguage');
        if (savedLang && translations[savedLang]) {
            this.currentLang = savedLang;
        } else {
            // Default to Indonesian if no valid saved language
            this.currentLang = 'id';
            localStorage.setItem('appLanguage', 'id');
        }

        // Apply language on load
        document.addEventListener('DOMContentLoaded', () => {
            this.updateContent();
            this.updateSelectElement();
        });
    }

    setLanguage(lang) {
        if (translations[lang]) {
            this.currentLang = lang;
            localStorage.setItem('appLanguage', lang);
            this.updateContent();
            return true;
        }
        console.error('Language not found:', lang);
        return false;
    }

    get(key, params = {}) {
        const langData = translations[this.currentLang];
        let text = langData[key] || key;

        // Replace params
        Object.keys(params).forEach(param => {
            text = text.replace(`{${param}}`, params[param]);
        });

        return text;
    }

    updateContent() {
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const text = this.get(key);

            // Check if element is an input with placeholder
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                if (element.hasAttribute('placeholder')) {
                    element.placeholder = text;
                }
            } else {
                element.textContent = text;
            }
        });

        // Update HTML lang attribute
        document.documentElement.lang = this.currentLang;
    }

    updateSelectElement() {
        const langSelect = document.getElementById('language');
        if (langSelect) {
            langSelect.value = this.currentLang;
        }
    }
}

// Initialize global i18n instance
const i18n = new I18n();

// Export for usage in other scripts if needed (though it's global)
window.i18n = i18n;
