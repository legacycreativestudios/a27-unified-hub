<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PendingRegistration extends Model
{
    protected $fillable = [
        'email',
        'otp',
        'token',
        'verified_at',
        'expires_at',
    ];
}
