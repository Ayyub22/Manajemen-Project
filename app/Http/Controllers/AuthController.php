<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Handle login request
     */
    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
            'role' => 'required|in:admin,developer'
        ]);

        // Find user by username
        $user = User::where('username', $request->username)->first();

        // Check if user exists and password matches (plain text for development)
        if (!$user || $user->password !== $request->password) {
            return response()->json([
                'success' => false,
                'message' => 'Username atau password salah'
            ], 401);
        }

        // Check if role matches
        if ($user->role !== $request->role) {
            return response()->json([
                'success' => false,
                'message' => "User ini bukan {$request->role}"
            ], 403);
        }

        // Create Sanctum token
        $token = $user->createToken('auth-token')->plainTextToken;

        // Create session record
        $userAgent = $request->header('User-Agent');
        $deviceInfo = $this->parseUserAgent($userAgent);
        
        \App\Models\UserSession::create([
            'user_id' => $user->id,
            'token' => $token, // Store full or hashed token reference if needed, here storing plain for simplicity/match with session logic
            'device_name' => $deviceInfo['device_name'],
            'device_type' => $deviceInfo['device_type'],
            'browser' => $deviceInfo['browser'],
            'browser_version' => $deviceInfo['browser_version'],
            'os' => $deviceInfo['os'],
            'ip_address' => $request->ip(),
            'location' => null, 
            'last_active_at' => now()
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Login berhasil',
            'data' => [
                'user' => [
                    'id' => $user->id,
                    'username' => $user->username,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'avatar' => "https://ui-avatars.com/api/?name=" . urlencode($user->name) . "&background=2563eb&color=fff"
                ],
                'token' => $token
            ]
        ], 200);
    }

    /**
     * Handle logout request
     */
    public function logout(Request $request)
    {
        // Revoke current token
        if ($request->user()) {
            $request->user()->currentAccessToken()->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'Logout berhasil'
        ], 200);
    }

    /**
     * Get current authenticated user
     */
    public function me(Request $request)
    {
        // Use Sanctum's authenticated user
        $user = $request->user();
        
        if (!$user) {
             return response()->json([
                'success' => false,
                'message' => 'Unauthorized' 
            ], 401);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $user->id,
                'username' => $user->username,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'avatar' => "https://ui-avatars.com/api/?name=" . urlencode($user->name) . "&background=2563eb&color=fff"
            ]
        ], 200);
    }

    /**
     * Get all users (for dropdowns, etc.)
     */
    public function users()
    {
        $users = User::select('id', 'name', 'email', 'role')->get();

        return response()->json([
            'success' => true,
            'message' => 'Data users berhasil diambil',
            'data' => $users
        ], 200);
    }

    /**
     * Parse User-Agent string to extract device information
     */
    private function parseUserAgent($userAgent)
    {
        $deviceInfo = [
            'device_name' => 'Unknown Device',
            'device_type' => 'desktop',
            'browser' => 'Unknown Browser',
            'browser_version' => '',
            'os' => 'Unknown OS'
        ];

        if (!$userAgent) {
            return $deviceInfo;
        }

        // Detect OS
        if (preg_match('/Windows NT (\d+\.\d+)/', $userAgent, $matches)) {
            $deviceInfo['os'] = 'Windows ' . $this->getWindowsVersion($matches[1]);
            $deviceInfo['device_name'] = 'Windows PC';
        } elseif (preg_match('/Mac OS X (\d+[._]\d+)/', $userAgent, $matches)) {
            $deviceInfo['os'] = 'macOS ' . str_replace('_', '.', $matches[1]);
            $deviceInfo['device_name'] = 'Mac';
        } elseif (preg_match('/Android (\d+(\.\d+)?)/', $userAgent, $matches)) {
            $deviceInfo['os'] = 'Android ' . $matches[1];
            $deviceInfo['device_type'] = 'mobile';
            $deviceInfo['device_name'] = 'Android Device';
        } elseif (preg_match('/iPhone OS (\d+[._]\d+)/', $userAgent, $matches)) {
            $deviceInfo['os'] = 'iOS ' . str_replace('_', '.', $matches[1]);
            $deviceInfo['device_type'] = 'mobile';
            $deviceInfo['device_name'] = 'iPhone';
        } elseif (preg_match('/iPad/', $userAgent)) {
            $deviceInfo['os'] = 'iPadOS';
            $deviceInfo['device_type'] = 'tablet';
            $deviceInfo['device_name'] = 'iPad';
        } elseif (preg_match('/Linux/', $userAgent)) {
            $deviceInfo['os'] = 'Linux';
            $deviceInfo['device_name'] = 'Linux PC';
        }

        // Detect Browser
        if (preg_match('/Edg\/(\d+\.\d+)/', $userAgent, $matches)) {
            $deviceInfo['browser'] = 'Edge';
            $deviceInfo['browser_version'] = $matches[1];
        } elseif (preg_match('/Chrome\/(\d+\.\d+)/', $userAgent, $matches)) {
            $deviceInfo['browser'] = 'Chrome';
            $deviceInfo['browser_version'] = $matches[1];
        } elseif (preg_match('/Firefox\/(\d+\.\d+)/', $userAgent, $matches)) {
            $deviceInfo['browser'] = 'Firefox';
            $deviceInfo['browser_version'] = $matches[1];
        } elseif (preg_match('/Safari\/(\d+\.\d+)/', $userAgent, $matches) && !preg_match('/Chrome/', $userAgent)) {
            $deviceInfo['browser'] = 'Safari';
            $deviceInfo['browser_version'] = $matches[1];
        } elseif (preg_match('/OPR\/(\d+\.\d+)/', $userAgent, $matches)) {
            $deviceInfo['browser'] = 'Opera';
            $deviceInfo['browser_version'] = $matches[1];
        }

        return $deviceInfo;
    }

    /**
     * Get Windows version name from NT version
     */
    private function getWindowsVersion($ntVersion)
    {
        $versions = [
            '10.0' => '10/11',
            '6.3' => '8.1',
            '6.2' => '8',
            '6.1' => '7',
            '6.0' => 'Vista',
            '5.1' => 'XP'
        ];

        return $versions[$ntVersion] ?? $ntVersion;
    }
}
