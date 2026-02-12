<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    /**
     * Display a listing of tasks.
     */
    public function index(Request $request)
    {
        $query = Task::with(['workspace', 'assignedTo', 'creator', 'comments.user']);

        // Filter by workspace if provided
        if ($request->has('workspace_id')) {
            $query->where('workspace_id', $request->workspace_id);
        }

        // Filter by status if provided
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by priority if provided
        if ($request->has('priority')) {
            $query->where('priority', $request->priority);
        }

        $tasks = $query->get();

        return response()->json([
            'success' => true,
            'message' => 'Data tasks berhasil diambil',
            'data' => $tasks
        ], 200);
    }

    /**
     * Store a newly created task.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'workspace_id' => 'required|exists:workspaces,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'priority' => 'nullable|in:low,medium,high',
            'status' => 'nullable|in:to_do,in_progress,completed',
            'assigned_to' => 'nullable|exists:users,id',
            'due_date' => 'nullable|date',
            'created_by' => 'required|exists:users,id'
        ]);

        $task = Task::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Task berhasil dibuat',
            'data' => $task->load(['workspace', 'assignedTo', 'creator'])
        ], 201);
    }

    /**
     * Display the specified task.
     */
    public function show($id)
    {
        $task = Task::with(['workspace', 'assignedTo', 'creator', 'reminders', 'attachments.uploader'])->find($id);

        if (!$task) {
            return response()->json([
                'success' => false,
                'message' => 'Task tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Data task berhasil diambil',
            'data' => $task
        ], 200);
    }

    /**
     * Update the specified task.
     */
    public function update(Request $request, $id)
    {
        $task = Task::find($id);

        if (!$task) {
            return response()->json([
                'success' => false,
                'message' => 'Task tidak ditemukan'
            ], 404);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'priority' => 'nullable|in:low,medium,high',
            'status' => 'nullable|in:to_do,in_progress,completed',
            'assigned_to' => 'nullable|exists:users,id',
            'due_date' => 'nullable|date'
        ]);

        $task->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Task berhasil diupdate',
            'data' => $task->load(['workspace', 'assignedTo', 'creator'])
        ], 200);
    }

    /**
     * Remove the specified task.
     */
    public function destroy($id)
    {
        $task = Task::find($id);

        if (!$task) {
            return response()->json([
                'success' => false,
                'message' => 'Task tidak ditemukan'
            ], 404);
        }

        $task->delete();

        return response()->json([
            'success' => true,
            'message' => 'Task berhasil dihapus'
        ], 200);
    }
}
