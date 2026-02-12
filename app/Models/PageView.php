<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PageView extends Model
{
    public $timestamps = false; // We only have created_at, no updated_at

    protected $fillable = [
        'path',
        'ip_hash',
        'user_agent',
        'referrer',
        'device_type',
        'country',
        'created_at',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];
}
