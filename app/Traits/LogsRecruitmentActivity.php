<?php

namespace App\Traits;

use App\Models\RecruitmentActivity;
use Illuminate\Database\Eloquent\Model;

trait LogsRecruitmentActivity
{
    /**
     * Log a recruitment activity
     *
     * @param string $action
     * @param Model|null $subject
     * @param array|null $data
     * @return void
     */
    protected function logActivity(string $action, ?Model $subject = null, ?array $data = null)
    {
        RecruitmentActivity::create([
            'user_id' => auth()->id() ?? 0,
            'action' => $action,
            'subject_type' => $subject ? get_class($subject) : null,
            'subject_id' => $subject ? $subject->id : null,
            'data' => $data,
            'ip_address' => request()->ip(),
        ]);
    }
}
