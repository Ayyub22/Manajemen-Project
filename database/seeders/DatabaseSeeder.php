<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create users
        $admin = User::create([
            'name' => 'Admin User',
            'username' => 'admin',
            'email' => 'admin@winrus.com',
            'role' => 'admin',
            'password' => 'admin1',
        ]);

        $yubz = User::create([
            'name' => 'Yubz',
            'username' => 'yubz',
            'email' => 'yubz@winrus.com',
            'role' => 'developer',
            'password' => 'yubz1',
        ]);

        $crystal = User::create([
            'name' => 'Crystal',
            'username' => 'crystal',
            'email' => 'crystal@winrus.com',
            'role' => 'developer',
            'password' => 'crystal',
        ]);

        $alaia = User::create([
            'name' => 'Alaia Elandari',
            'username' => 'alaia',
            'email' => 'alaia@winrus.com',
            'role' => 'developer',
            'password' => 'alaia1',
        ]);

        $mili = User::create([
            'name' => 'Mili Bijverd',
            'username' => 'mili',
            'email' => 'mili@winrus.com',
            'role' => 'developer',
            'password' => 'mili1',
        ]);

        // Create workspaces
        $workspaces = [
            [
                'name' => 'Wildan & Co.',
                'slug' => 'wildan-co',
                'description' => 'Project management for Wildan & Co.',
                'progress' => 75,
                'status' => 'on_progress',
                'created_by' => $admin->id,
            ],
            [
                'name' => 'Speziale',
                'slug' => 'speziale',
                'description' => 'Speziale project workspace',
                'progress' => 50,
                'status' => 'in_revision',
                'created_by' => $admin->id,
            ],
            [
                'name' => 'Burguntriac',
                'slug' => 'burguntriac',
                'description' => 'Burguntriac development workspace',
                'progress' => 33,
                'status' => 'on_progress',
                'created_by' => $admin->id,
            ],
            [
                'name' => 'Solenos',
                'slug' => 'solenos',
                'description' => 'Solenos project workspace',
                'progress' => 0,
                'status' => 'to_do',
                'created_by' => $admin->id,
            ],
        ];

        foreach ($workspaces as $workspaceData) {
            $workspace = \App\Models\Workspace::create($workspaceData);
            
            // Add members to workspace
            $workspace->members()->attach($admin->id, ['role' => 'admin', 'joined_at' => now()]);
            $workspace->members()->attach($yubz->id, ['role' => 'developer', 'joined_at' => now()]);
            $workspace->members()->attach($crystal->id, ['role' => 'developer', 'joined_at' => now()]);
        }

        // Get workspaces
        $wildanCo = \App\Models\Workspace::where('slug', 'wildan-co')->first();
        $speziale = \App\Models\Workspace::where('slug', 'speziale')->first();
        $burguntriac = \App\Models\Workspace::where('slug', 'burguntriac')->first();
        $solenos = \App\Models\Workspace::where('slug', 'solenos')->first();

        // Create tasks
        $tasks = [
            [
                'workspace_id' => $wildanCo->id,
                'title' => 'Design homepage mockup',
                'description' => 'Create homepage design mockup for client review',
                'priority' => 'high',
                'status' => 'in_progress',
                'assigned_to' => $yubz->id,
                'due_date' => now()->addDays(3),
                'created_by' => $admin->id,
            ],
            [
                'workspace_id' => $speziale->id,
                'title' => 'Fix login authentication',
                'description' => 'Resolve authentication issues on login page',
                'priority' => 'high',
                'status' => 'to_do',
                'assigned_to' => $crystal->id,
                'due_date' => now()->addDays(2),
                'created_by' => $admin->id,
            ],
            [
                'workspace_id' => $burguntriac->id,
                'title' => 'Update database schema',
                'description' => 'Add new tables for user management',
                'priority' => 'medium',
                'status' => 'in_progress',
                'assigned_to' => $admin->id,
                'due_date' => now()->addDays(5),
                'created_by' => $admin->id,
            ],
            [
                'workspace_id' => $solenos->id,
                'title' => 'Setup project structure',
                'description' => 'Initialize project with Laravel framework',
                'priority' => 'high',
                'status' => 'to_do',
                'assigned_to' => $admin->id,
                'due_date' => now()->addDays(1),
                'created_by' => $admin->id,
            ],
        ];

        foreach ($tasks as $taskData) {
            \App\Models\Task::create($taskData);
        }

        // Create bugs
        $bugs = [
            [
                'workspace_id' => $wildanCo->id,
                'title' => 'Form validation error',
                'description' => 'Email validation tidak bekerja dengan benar',
                'category' => 'Aduan pelangga',
                'status' => 'in_progress',
                'priority' => 'medium',
                'reported_by' => $yubz->id,
                'assigned_to' => $admin->id,
            ],
            [
                'workspace_id' => $speziale->id,
                'title' => 'Speziale',
                'description' => 'Logout bermasalah',
                'category' => 'Aduan pelangga',
                'status' => 'open',
                'priority' => 'high',
                'reported_by' => $crystal->id,
                'assigned_to' => $admin->id,
            ],
            [
                'workspace_id' => $burguntriac->id,
                'title' => 'Burguntriac',
                'description' => 'Comment tidak tersimpan',
                'category' => 'Aduan pelangga',
                'status' => 'resolved',
                'priority' => 'low',
                'reported_by' => $admin->id,
                'assigned_to' => $yubz->id,
                'resolved_at' => now()->subDays(2),
            ],
            [
                'workspace_id' => $solenos->id,
                'title' => 'Solenos',
                'description' => 'Tidak bisa mengupload foto',
                'category' => 'Aduan pelangga',
                'status' => 'in_progress',
                'priority' => 'medium',
                'reported_by' => $mili->id,
                'assigned_to' => $crystal->id,
            ],
        ];

        foreach ($bugs as $bugData) {
            \App\Models\Bug::create($bugData);
        }

        // Create activities
        $activities = [
            [
                'user_id' => $yubz->id,
                'workspace_id' => null,
                'subject_type' => 'App\Models\User',
                'subject_id' => $yubz->id,
                'action' => 'started',
                'description' => 'Start using Winrus today. Say hello!',
            ],
            [
                'user_id' => $crystal->id,
                'workspace_id' => $wildanCo->id,
                'subject_type' => 'App\Models\Workspace',
                'subject_id' => $wildanCo->id,
                'action' => 'commented',
                'description' => 'Commented: "Hosting: https://..." on Wildan & Co.',
            ],
            [
                'user_id' => $alaia->id,
                'workspace_id' => $speziale->id,
                'subject_type' => 'App\Models\User',
                'subject_id' => $mili->id,
                'action' => 'added',
                'description' => 'Added Mili Bijverd on Speziale',
            ],
            [
                'user_id' => $mili->id,
                'workspace_id' => null,
                'subject_type' => 'App\Models\User',
                'subject_id' => $mili->id,
                'action' => 'started',
                'description' => 'Start using Winrus today. Say hello!',
            ],
        ];

        foreach ($activities as $activityData) {
            \App\Models\Activity::create($activityData);
        }

        // Create reminders
        $reminders = [
            [
                'user_id' => $admin->id,
                'workspace_id' => $solenos->id,
                'task_id' => null,
                'title' => 'Solenos',
                'due_date' => now()->addHours(2),
                'is_completed' => false,
            ],
            [
                'user_id' => $admin->id,
                'workspace_id' => $speziale->id,
                'task_id' => null,
                'title' => 'Speziale',
                'due_date' => now()->addDays(1),
                'is_completed' => false,
            ],
            [
                'user_id' => $admin->id,
                'workspace_id' => $burguntriac->id,
                'task_id' => null,
                'title' => 'Burguntriac',
                'due_date' => now()->addDays(2),
                'is_completed' => false,
            ],
            [
                'user_id' => $admin->id,
                'workspace_id' => $wildanCo->id,
                'task_id' => null,
                'title' => 'Wildan & Co.',
                'due_date' => now()->addDays(3),
                'is_completed' => false,
            ],
        ];

        foreach ($reminders as $reminderData) {
            \App\Models\Reminder::create($reminderData);
        }

        $this->command->info('Database seeded successfully!');
    }
}
