<?php

namespace App\Http\Controllers;

use App\Models\Reminder;
use Illuminate\Http\Request;

class ReminderController extends Controller
{
    /**
     * Display a listing of reminders.
     */
    public function index(Request $request)
    {
        $query = Reminder::with(['task', 'user']);

        // Filter by user
        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        // Filter by task
        if ($request->has('task_id')) {
            $query->where('task_id', $request->task_id);
        }

        // Only upcoming reminders
        if ($request->get('upcoming', false)) {
            $query->where('remind_at', '>=', now());
        }

        $reminders = $query->orderBy('remind_at', 'asc')->get();

        return response()->json([
            'success' => true,
            'message' => 'Data reminders berhasil diambil',
            'data' => $reminders
        ], 200);
    }

    /**
     * Store a newly created reminder.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'task_id' => 'required|exists:tasks,id',
            'user_id' => 'nullable|exists:users,id',
            'remind_at' => 'required|date',
            'message' => 'nullable|string'
        ]);

        // Set default user_id
        if (!isset($validated['user_id'])) {
            $validated['user_id'] = 1; // Default to admin
        }

        $reminder = Reminder::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Reminder berhasil dibuat',
            'data' => $reminder
        ], 201);
    }

    /**
     * Display the specified reminder.
     */
    public function show($id)
    {
        $reminder = Reminder::with(['task', 'user'])->find($id);

        if (!$reminder) {
            return response()->json([
                'success' => false,
                'message' => 'Reminder tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Data reminder berhasil diambil',
            'data' => $reminder
        ], 200);
    }

    /**
     * Update the specified reminder.
     */
    public function update(Request $request, $id)
    {
        $reminder = Reminder::find($id);

        if (!$reminder) {
            return response()->json([
                'success' => false,
                'message' => 'Reminder tidak ditemukan'
            ], 404);
        }

        $validated = $request->validate([
            'remind_at' => 'sometimes|date',
            'message' => 'nullable|string'
        ]);

        $reminder->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Reminder berhasil diupdate',
            'data' => $reminder
        ], 200);
    }

    /**
     * Remove the specified reminder.
     */
    public function destroy($id)
    {
        $reminder = Reminder::find($id);

        if (!$reminder) {
            return response()->json([
                'success' => false,
                'message' => 'Reminder tidak ditemukan'
            ], 404);
        }

        $reminder->delete();

        return response()->json([
            'success' => true,
            'message' => 'Reminder berhasil dihapus'
        ], 200);
    }
}
