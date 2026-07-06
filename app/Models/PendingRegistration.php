<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PendingRegistration extends Model
{
    protected $fillable = [
        'email',
        'otp',
        'registration_data',
        'token',
        'verified_at',
        'expires_at',
    ];

    protected $casts = [
        'registration_data' => 'array',
    ];
}
