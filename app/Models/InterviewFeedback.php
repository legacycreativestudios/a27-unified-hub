<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InterviewFeedback extends Model
{
    protected $fillable = [
        'interview_id',
        'rating',
        'technical_rating',
        'cultural_rating',
        'feedback',
        'decision',
    ];

    public function interview()
    {
        return $this->belongsTo(Interview::class);
    }
}
