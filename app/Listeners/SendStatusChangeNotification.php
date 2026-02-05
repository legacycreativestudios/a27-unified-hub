<?php

namespace App\Listeners;

use App\Events\JobApplicationStatusChanged;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;

class SendStatusChangeNotification implements ShouldQueue
{
    /**
     * Create the event listener.
     */
    public function __construct()
    {
        //
    }

    /**
     * Handle the event.
     */
    public function handle(JobApplicationStatusChanged $event): void
    {
        $application = $event->application;
        $applicant = $application->applicant;

        if ($applicant->email) {
            \Illuminate\Support\Facades\Mail::to($applicant->email)
                ->send(new \App\Mail\ApplicationStatusMail($application));
        }
    }
}
