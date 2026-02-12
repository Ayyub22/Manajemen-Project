<?php

namespace App\Http\Controllers;

use App\Models\Bug;
use Illuminate\Http\Request;

class BugController extends Controller
{
    /**
     * Display a listing of bugs.
     */
    public function index(Request $request)
    {
        $query = Bug::with(['workspace', 'reporter', 'assignedTo']);

        // Filter by workspace
        if ($request->has('workspace_id')) {
            $query->where('workspace_id', $request->workspace_id);
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by priority
        if ($request->has('priority')) {
            $query->where('priority', $request->priority);
        }

        $bugs = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'message' => 'Data bugs berhasil diambil',
            'data' => $bugs
        ], 200);
    }

    /**
     * Store a newly created bug.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'workspace_id' => 'required|exists:workspaces,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|in:open,in_progress,resolved,closed',
            'priority' => 'nullable|in:low,medium,high,critical',
            'reported_by' => 'nullable|exists:users,id',
            'assigned_to' => 'nullable|exists:users,id',
        ]);

        // Set defaults
        if (!isset($validated['status'])) {
            $validated['status'] = 'open';
        }
        if (!isset($validated['priority'])) {
            $validated['priority'] = 'medium';
        }
        if (!isset($validated['reported_by'])) {
            $validated['reported_by'] = 1; // Default to admin
        }

        $bug = Bug::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Bug berhasil dibuat',
            'data' => $bug
        ], 201);
    }

    /**
     * Display the specified bug.
     */
    public function show($id)
    {
        $bug = Bug::with(['workspace', 'reporter', 'assignedTo'])->find($id);

        if (!$bug) {
            return response()->json([
                'success' => false,
                'message' => 'Bug tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Data bug berhasil diambil',
            'data' => $bug
        ], 200);
    }

    /**
     * Update the specified bug.
     */
    public function update(Request $request, $id)
    {
        $bug = Bug::find($id);

        if (!$bug) {
            return response()->json([
                'success' => false,
                'message' => 'Bug tidak ditemukan'
            ], 404);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|in:open,in_progress,resolved,closed',
            'priority' => 'nullable|in:low,medium,high,critical',
            'assigned_to' => 'nullable|exists:users,id',
        ]);

        $bug->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Bug berhasil diupdate',
            'data' => $bug
        ], 200);
    }

    /**
     * Remove the specified bug.
     */
    public function destroy($id)
    {
        $bug = Bug::find($id);

        if (!$bug) {
            return response()->json([
                'success' => false,
                'message' => 'Bug tidak ditemukan'
            ], 404);
        }

        $bug->delete();

        return response()->json([
            'success' => true,
            'message' => 'Bug berhasil dihapus'
        ], 200);
    }
}
