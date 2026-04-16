<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JobRole extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'slug', 'industry_id', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];

    public function industry()
    {
        return $this->belongsTo(JobIndustry::class);
    }
}
