<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class JobReport extends Model
{
    protected $fillable = ['job_id', 'user_id', 'reason', 'description', 'status'];
    
    public function job()
    {
        return $this->belongsTo(JobListing::class, 'job_id');
    }

    public function reporter()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
