<?php

namespace App\Http\Controllers;

use App\Models\UserSession;
use Illuminate\Http\Request;

class UserSessionController extends Controller
{
    /**
     * Get all active sessions for the authenticated user
     */
    public function index(Request $request)
    {
        $sessions = UserSession::where('user_id', $request->user()->id)
            ->orderBy('last_active_at', 'desc')
            ->get();

        // Mark current session
        $currentToken = $request->bearerToken();
        $sessions = $sessions->map(function ($session) use ($currentToken) {
            $session->is_current = ($session->token === $currentToken);
            return $session;
        });

        return response()->json([
            'success' => true,
            'data' => $sessions
        ]);
    }

    /**
     * Revoke a specific session
     */
    public function destroy(Request $request, $id)
    {
        $session = UserSession::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->firstOrFail();

        // Don't allow revoking current session
        if ($session->token === $request->bearerToken()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot revoke current session'
            ], 400);
        }

        // Revoke the token in Sanctum
        if ($session->token) {
            $request->user()->tokens()->where('token', hash('sha256', $session->token))->delete();
        }

        $session->delete();

        return response()->json([
            'success' => true,
            'message' => 'Session revoked successfully'
        ]);
    }
}
