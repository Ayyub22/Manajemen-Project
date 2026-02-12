<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\UserSession;
use App\Models\User;

class UserSessionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get first user (admin)
        $user = User::first();
        
        if (!$user) {
            $this->command->error('No users found. Please run UserSeeder first.');
            return;
        }

        // Create sample sessions for the user
        $sessions = [
            [
                'user_id' => $user->id,
                'token' => base64_encode($user->id . ':' . time()),
                'device_name' => 'Windows PC',
                'device_type' => 'desktop',
                'browser' => 'Chrome',
                'browser_version' => '120.0',
                'os' => 'Windows 10/11',
                'ip_address' => '127.0.0.1',
                'location' => 'Jakarta, Indonesia',
                'last_active_at' => now(),
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'user_id' => $user->id,
                'token' => base64_encode($user->id . ':' . (time() - 7200)),
                'device_name' => 'iPhone',
                'device_type' => 'mobile',
                'browser' => 'Safari',
                'browser_version' => '17.0',
                'os' => 'iOS 17.2',
                'ip_address' => '192.168.1.101',
                'location' => 'Surabaya, Indonesia',
                'last_active_at' => now()->subHours(2),
                'created_at' => now()->subHours(2),
                'updated_at' => now()->subHours(2)
            ],
            [
                'user_id' => $user->id,
                'token' => base64_encode($user->id . ':' . (time() - 86400)),
                'device_name' => 'Mac',
                'device_type' => 'desktop',
                'browser' => 'Firefox',
                'browser_version' => '121.0',
                'os' => 'macOS 14.2',
                'ip_address' => '192.168.1.102',
                'location' => 'Bandung, Indonesia',
                'last_active_at' => now()->subDay(),
                'created_at' => now()->subDay(),
                'updated_at' => now()->subDay()
            ]
        ];

        foreach ($sessions as $session) {
            UserSession::create($session);
        }

        $this->command->info('User sessions seeded successfully!');
    }
}
