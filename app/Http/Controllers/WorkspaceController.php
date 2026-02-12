<?php

namespace App\Http\Controllers;

use App\Models\Workspace;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class WorkspaceController extends Controller
{
    /**
     * Display a listing of workspaces.
     */
    public function index()
    {
        $user = auth()->user();
        
        if ($user) {
            // Return workspaces where user is member or creator
            $workspaces = Workspace::whereHas('members', function($q) use ($user) {
                $q->where('user_id', $user->id);
            })->orWhere('created_by', $user->id)
              ->with(['creator', 'members', 'tasks'])
              ->get();
        } else {
            // Fallback for development/testing without proper auth
            $workspaces = Workspace::with(['creator', 'members', 'tasks'])->get();
        }
        
        return response()->json([
            'success' => true,
            'message' => 'Data workspaces berhasil diambil',
            'data' => $workspaces
        ], 200);
    }

    /**
     * Store a newly created workspace.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'logo' => 'nullable|string',
            'progress' => 'nullable|integer|min:0|max:100',
            'status' => 'nullable|in:to_do,on_progress,in_revision,completed',
            'created_by' => 'nullable|exists:users,id'
        ]);

        // Set default created_by to first user if not provided (for development)
        if (!isset($validated['created_by'])) {
            $validated['created_by'] = 1; // Default to first user (admin)
        }

        // Generate slug from name
        $validated['slug'] = Str::slug($validated['name']);

        $workspace = Workspace::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Workspace berhasil dibuat',
            'data' => $workspace
        ], 201);
    }

    /**
     * Display the specified workspace.
     */
    public function show($id)
    {
        $workspace = Workspace::with(['creator', 'members', 'tasks'])->find($id);

        if (!$workspace) {
            return response()->json([
                'success' => false,
                'message' => 'Workspace tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Data workspace berhasil diambil',
            'data' => $workspace
        ], 200);
    }

    /**
     * Update the specified workspace.
     */
    public function update(Request $request, $id)
    {
        $workspace = Workspace::find($id);

        if (!$workspace) {
            return response()->json([
                'success' => false,
                'message' => 'Workspace tidak ditemukan'
            ], 404);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'logo' => 'nullable|string',
            'progress' => 'nullable|integer|min:0|max:100',
            'status' => 'nullable|in:to_do,on_progress,in_revision,completed'
        ]);

        // Update slug if name is changed
        if (isset($validated['name'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $workspace->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Workspace berhasil diupdate',
            'data' => $workspace
        ], 200);
    }

    /**
     * Remove the specified workspace.
     */
    public function destroy($id)
    {
        $workspace = Workspace::find($id);

        if (!$workspace) {
            return response()->json([
                'success' => false,
                'message' => 'Workspace tidak ditemukan'
            ], 404);
        }

        $workspace->delete();

        return response()->json([
            'success' => true,
            'message' => 'Workspace berhasil dihapus'
        ], 200);
    }

    /**
     * Add member to workspace.
     */
    public function addMember(Request $request, $id)
    {
        $workspace = Workspace::find($id);

        if (!$workspace) {
            return response()->json([
                'success' => false,
                'message' => 'Workspace tidak ditemukan'
            ], 404);
        }

        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'role' => 'nullable|in:admin,member,viewer'
        ]);

        // Check if user is already a member
        if ($workspace->members()->where('user_id', $validated['user_id'])->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'User sudah menjadi member workspace ini'
            ], 400);
        }

        $role = $validated['role'] ?? 'member';
        $workspace->members()->attach($validated['user_id'], [
            'role' => $role, 
            'joined_at' => now(),
            'status' => 'pending'
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Undangan berhasil dikirim',
            'data' => $workspace->members()->where('user_id', $validated['user_id'])->first()
        ], 201);
    }

    /**
     * Accept workspace invitation.
     */
    public function acceptInvite($id)
    {
        $workspace = Workspace::find($id);
        $user = auth()->user();

        if (!$workspace) {
            return response()->json(['success' => false, 'message' => 'Workspace tidak ditemukan'], 404);
        }

        $member = $workspace->members()->where('user_id', $user->id)->first();

        if (!$member) {
            return response()->json(['success' => false, 'message' => 'Undangan tidak ditemukan'], 404);
        }

        $workspace->members()->updateExistingPivot($user->id, ['status' => 'active']);

        return response()->json([
            'success' => true,
            'message' => 'Undangan diterima, Anda sekarang anggota workspace'
        ], 200);
    }

    /**
     * Decline workspace invitation.
     */
    public function declineInvite($id)
    {
        $workspace = Workspace::find($id);
        $user = auth()->user();

        if (!$workspace) {
            return response()->json(['success' => false, 'message' => 'Workspace tidak ditemukan'], 404);
        }

        $workspace->members()->detach($user->id);

        return response()->json([
            'success' => true,
            'message' => 'Undangan ditolak'
        ], 200);
    }

    /**
     * Remove member from workspace.
     */
    public function removeMember($id, $userId)
    {
        $workspace = Workspace::find($id);

        if (!$workspace) {
            return response()->json([
                'success' => false,
                'message' => 'Workspace tidak ditemukan'
            ], 404);
        }

        // Check if user is a member
        if (!$workspace->members()->where('user_id', $userId)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'User bukan member workspace ini'
            ], 404);
        }

        $workspace->members()->detach($userId);

        return response()->json([
            'success' => true,
            'message' => 'Member berhasil dihapus'
        ], 200);
    }
}
