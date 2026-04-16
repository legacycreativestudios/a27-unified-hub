<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ExperienceLevel extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'slug', 'rank', 'years_min', 'years_max', 'sort_order', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];
}
