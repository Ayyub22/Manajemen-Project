<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class UserPreferencesController extends Controller
{
    /**
     * Get user preferences
     */
    public function index(Request $request)
    {
        $user = $request->user();
        
        return response()->json([
            'success' => true,
            'data' => $user->preferences ?? []
        ]);
    }

    /**
     * Update user preferences
     */
    public function update(Request $request)
    {
        $user = $request->user();
        
        $validated = $request->validate([
            'notifications' => 'nullable|array',
            'notifications.emailTaskAssign' => 'nullable|boolean',
            'notifications.emailProjectUpdate' => 'nullable|boolean',
            'notifications.emailMentions' => 'nullable|boolean',
            'notifications.pushNotifications' => 'nullable|boolean',
            'notifications.soundAlerts' => 'nullable|boolean',
            
            'appearance' => 'nullable|array',
            'appearance.theme' => 'nullable|in:light,dark,auto',
            'appearance.compactMode' => 'nullable|boolean',
            'appearance.showAnimations' => 'nullable|boolean',
            
            'privacy' => 'nullable|array',
            'privacy.profileVisibility' => 'nullable|boolean',
            'privacy.activityStatus' => 'nullable|boolean',
            'privacy.twoFactorEnabled' => 'nullable|boolean',
            
            'preferences' => 'nullable|array',
            'preferences.language' => 'nullable|in:id,en',
            'preferences.timezone' => 'nullable|string',
            'preferences.defaultView' => 'nullable|in:grid,list',
            'preferences.autoRefresh' => 'nullable|boolean',
        ]);

        // Merge with existing preferences
        $currentPreferences = $user->preferences ?? [];
        $user->preferences = array_merge($currentPreferences, $validated);
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Preferences updated successfully',
            'data' => $user->preferences
        ]);
    }
}
