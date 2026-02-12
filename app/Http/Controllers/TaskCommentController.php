<?php

namespace App\Http\Controllers;

use App\Models\TaskComment;
use App\Models\Task;
use Illuminate\Http\Request;

class TaskCommentController extends Controller
{
    /**
     * Get all comments for a task.
     */
    public function index($taskId)
    {
        $task = Task::find($taskId);

        if (!$task) {
            return response()->json([
                'success' => false,
                'message' => 'Task tidak ditemukan'
            ], 404);
        }

        $comments = TaskComment::where('task_id', $taskId)
                               ->with('user')
                               ->orderBy('created_at', 'desc')
                               ->get();

        return response()->json([
            'success' => true,
            'message' => 'Data comments berhasil diambil',
            'data' => $comments
        ], 200);
    }

    /**
     * Create a new comment.
     */
    public function store(Request $request, $taskId)
    {
        $task = Task::find($taskId);

        if (!$task) {
            return response()->json([
                'success' => false,
                'message' => 'Task tidak ditemukan'
            ], 404);
        }

        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'comment' => 'required|string'
        ]);

        $comment = TaskComment::create([
            'task_id' => $taskId,
            'user_id' => $validated['user_id'],
            'comment' => $validated['comment']
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Comment berhasil ditambahkan',
            'data' => $comment->load('user')
        ], 201);
    }

    /**
     * Delete a comment.
     */
    public function destroy($id)
    {
        $comment = TaskComment::find($id);

        if (!$comment) {
            return response()->json([
                'success' => false,
                'message' => 'Comment tidak ditemukan'
            ], 404);
        }

        $comment->delete();

        return response()->json([
            'success' => true,
            'message' => 'Comment berhasil dihapus'
        ], 200);
    }
}
