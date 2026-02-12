<?php

namespace App\Http\Controllers;

use App\Models\TaskAttachment;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class TaskAttachmentController extends Controller
{
    /**
     * Get all attachments for a task.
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

        $attachments = TaskAttachment::where('task_id', $taskId)
                                     ->with('uploader')
                                     ->get();

        return response()->json([
            'success' => true,
            'message' => 'Data attachments berhasil diambil',
            'data' => $attachments
        ], 200);
    }

    /**
     * Upload file to task.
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

        $request->validate([
            'file' => 'required|file|max:10240', // Max 10MB
            'uploaded_by' => 'required|exists:users,id'
        ]);

        $file = $request->file('file');
        
        // Generate unique filename
        $fileName = time() . '_' . $file->getClientOriginalName();
        
        // Store file in storage/app/public/task_attachments
        $filePath = $file->storeAs('task_attachments', $fileName, 'public');

        // Create attachment record
        $attachment = TaskAttachment::create([
            'task_id' => $taskId,
            'file_name' => $file->getClientOriginalName(),
            'file_path' => $filePath,
            'file_type' => $file->getMimeType(),
            'file_size' => $file->getSize(),
            'uploaded_by' => $request->uploaded_by
        ]);

        return response()->json([
            'success' => true,
            'message' => 'File berhasil diupload',
            'data' => $attachment->load('uploader')
        ], 201);
    }

    /**
     * Download attachment.
     */
    public function download($id)
    {
        $attachment = TaskAttachment::find($id);

        if (!$attachment) {
            return response()->json([
                'success' => false,
                'message' => 'Attachment tidak ditemukan'
            ], 404);
        }

        $filePath = storage_path('app/public/' . $attachment->file_path);

        if (!file_exists($filePath)) {
            return response()->json([
                'success' => false,
                'message' => 'File tidak ditemukan di server'
            ], 404);
        }

        return response()->download($filePath, $attachment->file_name);
    }

    /**
     * Delete attachment.
     */
    public function destroy($id)
    {
        $attachment = TaskAttachment::find($id);

        if (!$attachment) {
            return response()->json([
                'success' => false,
                'message' => 'Attachment tidak ditemukan'
            ], 404);
        }

        // Delete file from storage
        if (Storage::disk('public')->exists($attachment->file_path)) {
            Storage::disk('public')->delete($attachment->file_path);
        }

        // Delete record from database
        $attachment->delete();

        return response()->json([
            'success' => true,
            'message' => 'Attachment berhasil dihapus'
        ], 200);
    }

    /**
     * Get attachment info.
     */
    public function show($id)
    {
        $attachment = TaskAttachment::with(['task', 'uploader'])->find($id);

        if (!$attachment) {
            return response()->json([
                'success' => false,
                'message' => 'Attachment tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Data attachment berhasil diambil',
            'data' => $attachment
        ], 200);
    }
}
