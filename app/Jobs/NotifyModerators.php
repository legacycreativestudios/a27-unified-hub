<?php

namespace App\Jobs;

use App\Models\User;
use App\Notifications\SystemNotification;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Notification;

class NotifyModerators implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $title;
    public $message;
    public $type;
    public $link;
    public $icon;
    public $module;

    /**
     * Create a new job instance.
     */
    public function __construct(string $title, string $message, string $type = 'info', ?string $link = null, ?string $icon = null, ?string $module = null)
    {
        $this->title = $title;
        $this->message = $message;
        $this->type = $type;
        $this->link = $link;
        $this->icon = $icon;
        $this->module = $module;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $moderators = User::whereIn('role', ['admin', 'staff'])->get();

        if ($moderators->isNotEmpty()) {
            Notification::send($moderators, new SystemNotification(
                $this->title,
                $this->message,
                $this->type,
                $this->link,
                $this->icon,
                $this->module
            ));
        }
    }
}
