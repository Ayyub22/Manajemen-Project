<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Workspace extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'logo',
        'description',
        'progress',
        'status',
        'created_by',
    ];

    protected $casts = [
        'progress' => 'integer',
    ];

    // Relationships
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function members()
    {
        return $this->belongsToMany(User::class, 'workspace_members')
                    ->withPivot('role', 'joined_at')
                    ->withTimestamps();
    }

    public function tasks()
    {
        return $this->hasMany(Task::class);
    }

    public function bugs()
    {
        return $this->hasMany(Bug::class);
    }

    public function activities()
    {
        return $this->hasMany(Activity::class);
    }

    public function reminders()
    {
        return $this->hasMany(Reminder::class);
    }
}
