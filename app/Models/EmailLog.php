<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EmailLog extends Model
{
    protected $fillable = [
        'recipient',
        'subject',
        'template_name',
        'status',
        'error_message',
        'payload',
        'job_id',
        'message_id',
    ];

    protected $casts = [
        'payload' => 'array',
    ];
}
