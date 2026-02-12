<?php

namespace App\Http\Controllers;

use App\Models\Priority;
use Illuminate\Http\Request;

class PriorityController extends Controller
{
    /**
     * Display user's priority list.
     */
    public function index(Request $request)
    {
        $query = Priority::with(['task.workspace', 'task.assignedTo', 'user'])
                        ->orderBy('order', 'asc');

        // Filter by user if provided
        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        $priorities = $query->get();

        // Group by workspace for display
        $groupedByWorkspace = $priorities->groupBy(function ($priority) {
            return $priority->task->workspace->name;
        });

        return response()->json([
            'success' => true,
            'message' => 'Data priorities berhasil diambil',
            'data' => $priorities,
            'grouped_by_workspace' => $groupedByWorkspace
        ], 200);
    }

    /**
     * Add task to user's priority list.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'task_id' => 'required|exists:tasks,id',
            'order' => 'nullable|integer'
        ]);

        // Check if already exists
        $existing = Priority::where('user_id', $validated['user_id'])
                           ->where('task_id', $validated['task_id'])
                           ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'Task sudah ada di priority list'
            ], 422);
        }

        // If no order specified, add to end
        if (!isset($validated['order'])) {
            $maxOrder = Priority::where('user_id', $validated['user_id'])->max('order');
            $validated['order'] = $maxOrder ? $maxOrder + 1 : 0;
        }

        $priority = Priority::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Task berhasil ditambahkan ke priority list',
            'data' => $priority->load(['task.workspace', 'user'])
        ], 201);
    }

    /**
     * Update priority order.
     */
    public function update(Request $request, $id)
    {
        $priority = Priority::find($id);

        if (!$priority) {
            return response()->json([
                'success' => false,
                'message' => 'Priority tidak ditemukan'
            ], 404);
        }

        $validated = $request->validate([
            'order' => 'required|integer'
        ]);

        $priority->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Priority order berhasil diupdate',
            'data' => $priority->load(['task.workspace', 'user'])
        ], 200);
    }

    /**
     * Remove task from priority list.
     */
    public function destroy($id)
    {
        $priority = Priority::find($id);

        if (!$priority) {
            return response()->json([
                'success' => false,
                'message' => 'Priority tidak ditemukan'
            ], 404);
        }

        $priority->delete();

        return response()->json([
            'success' => true,
            'message' => 'Task berhasil dihapus dari priority list'
        ], 200);
    }

    /**
     * Reorder all priorities for a user.
     */
    public function reorder(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'priorities' => 'required|array',
            'priorities.*.id' => 'required|exists:priorities,id',
            'priorities.*.order' => 'required|integer'
        ]);

        foreach ($validated['priorities'] as $priorityData) {
            Priority::where('id', $priorityData['id'])
                   ->where('user_id', $validated['user_id'])
                   ->update(['order' => $priorityData['order']]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Priority order berhasil diupdate'
        ], 200);
    }
}
