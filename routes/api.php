<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\WorkspaceController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\PriorityController;
use App\Http\Controllers\TaskAttachmentController;
use App\Http\Controllers\TaskCommentController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BugController;
use App\Http\Controllers\ActivityController;
use App\Http\Controllers\ReminderController;

// Test endpoint
Route::get('/test', function () {
    return response()->json([
        'message' => 'API jalan',
        'timestamp' => now()
    ]);
});

// Authentication Routes
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    
    // Protected Auth Routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
        Route::get('/users', [AuthController::class, 'users']);
    });
});

// Workspace API Routes
Route::prefix('workspaces')->group(function () {
        Route::get('/', [WorkspaceController::class, 'index']);           // GET all workspaces
        Route::post('/', [WorkspaceController::class, 'store']);          // CREATE workspace
        Route::get('/{id}', [WorkspaceController::class, 'show']);        // GET single workspace
        Route::put('/{id}', [WorkspaceController::class, 'update']);      // UPDATE workspace
        Route::delete('/{id}', [WorkspaceController::class, 'destroy']);  // DELETE workspace
        
        // Member Management
        Route::post('/{id}/members', [WorkspaceController::class, 'addMember']);        // ADD member (Invite)
        Route::delete('/{id}/members/{userId}', [WorkspaceController::class, 'removeMember']); // REMOVE member
        
        // Invitations
        Route::post('/{id}/accept-invite', [WorkspaceController::class, 'acceptInvite']); // ACCEPT invite
        Route::post('/{id}/decline-invite', [WorkspaceController::class, 'declineInvite']); // DECLINE invite
    });

    // Task API Routes
    Route::prefix('tasks')->group(function () {
        Route::get('/', [TaskController::class, 'index']);                // GET all tasks (with filters)
        Route::post('/', [TaskController::class, 'store']);               // CREATE task
    Route::get('/{id}', [TaskController::class, 'show']);             // GET single task
    Route::put('/{id}', [TaskController::class, 'update']);           // UPDATE task
    Route::delete('/{id}', [TaskController::class, 'destroy']);       // DELETE task
});

// Priority API Routes
Route::prefix('priorities')->group(function () {
    Route::get('/', [PriorityController::class, 'index']);            // GET user's priority list
    Route::post('/', [PriorityController::class, 'store']);           // ADD task to priority
    Route::put('/{id}', [PriorityController::class, 'update']);       // UPDATE priority order
    Route::delete('/{id}', [PriorityController::class, 'destroy']);   // REMOVE from priority
    Route::post('/reorder', [PriorityController::class, 'reorder']);  // REORDER all priorities
});

// Task Attachment API Routes
Route::prefix('tasks/{taskId}/attachments')->group(function () {
    Route::get('/', [TaskAttachmentController::class, 'index']);      // GET all attachments for task
    Route::post('/', [TaskAttachmentController::class, 'store']);     // UPLOAD file to task
});

Route::prefix('attachments')->group(function () {
    Route::get('/{id}', [TaskAttachmentController::class, 'show']);        // GET attachment info
    Route::get('/{id}/download', [TaskAttachmentController::class, 'download']); // DOWNLOAD file
    Route::delete('/{id}', [TaskAttachmentController::class, 'destroy']);  // DELETE attachment
});

// Task Comment API Routes
Route::prefix('tasks/{taskId}/comments')->group(function () {
    Route::get('/', [TaskCommentController::class, 'index']);         // GET all comments for task
    Route::post('/', [TaskCommentController::class, 'store']);        // CREATE comment
});

Route::prefix('comments')->group(function () {
    Route::delete('/{id}', [TaskCommentController::class, 'destroy']); // DELETE comment
});

// Bug API Routes
Route::prefix('bugs')->group(function () {
    Route::get('/', [BugController::class, 'index']);                 // GET all bugs (with filters)
    Route::post('/', [BugController::class, 'store']);                // CREATE bug
    Route::get('/{id}', [BugController::class, 'show']);              // GET single bug
    Route::put('/{id}', [BugController::class, 'update']);            // UPDATE bug
    Route::delete('/{id}', [BugController::class, 'destroy']);        // DELETE bug
});

// Activity API Routes
Route::prefix('activities')->group(function () {
    Route::get('/', [ActivityController::class, 'index']);            // GET activities (with filters)
    Route::post('/', [ActivityController::class, 'store']);           // CREATE activity log
    Route::get('/{id}', [ActivityController::class, 'show']);         // GET single activity
});

// Reminder API Routes
Route::prefix('reminders')->group(function () {
    Route::get('/', [ReminderController::class, 'index']);            // GET reminders (with filters)
    Route::post('/', [ReminderController::class, 'store']);           // CREATE reminder
    Route::get('/{id}', [ReminderController::class, 'show']);         // GET single reminder
    Route::put('/{id}', [ReminderController::class, 'update']);       // UPDATE reminder
    Route::delete('/{id}', [ReminderController::class, 'destroy']);   // DELETE reminder
});

// User Preferences API Routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user/preferences', [App\Http\Controllers\UserPreferencesController::class, 'index']);
    Route::put('/user/preferences', [App\Http\Controllers\UserPreferencesController::class, 'update']);
    
    // User Sessions API Routes
    Route::get('/user/sessions', [App\Http\Controllers\UserSessionController::class, 'index']);
    Route::delete('/user/sessions/{id}', [App\Http\Controllers\UserSessionController::class, 'destroy']);
});

// End of file (Sanctum group removed)

