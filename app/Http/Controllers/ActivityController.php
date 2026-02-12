<?php

namespace App\Http\Controllers;

use App\Models\Activity;
use Illuminate\Http\Request;

class ActivityController extends Controller
{
    /**
     * Display a listing of activities.
     */
    public function index(Request $request)
    {
        $query = Activity::with(['user', 'workspace']);

        // Filter by workspace
        if ($request->has('workspace_id')) {
            $query->where('workspace_id', $request->workspace_id);
        }

        // Filter by user
        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        // Filter by type
        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        // Limit results (default 50)
        $limit = $request->get('limit', 50);
        $activities = $query->orderBy('created_at', 'desc')->limit($limit)->get();

        return response()->json([
            'success' => true,
            'message' => 'Data activities berhasil diambil',
            'data' => $activities
        ], 200);
    }

    /**
     * Store a newly created activity.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'workspace_id' => 'nullable|exists:workspaces,id',
            'subject_type' => 'required|string',
            'subject_id' => 'required|integer',
            'action' => 'required|string',
            'description' => 'required|string'
        ]);

        $activity = Activity::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Activity berhasil dibuat',
            'data' => $activity->load(['user', 'workspace'])
        ], 201);
    }

    /**
     * Display the specified activity.
     */
    public function show($id)
    {
        $activity = Activity::with(['user', 'workspace'])->find($id);

        if (!$activity) {
            return response()->json([
                'success' => false,
                'message' => 'Activity tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Data activity berhasil diambil',
            'data' => $activity
        ], 200);
    }
}
