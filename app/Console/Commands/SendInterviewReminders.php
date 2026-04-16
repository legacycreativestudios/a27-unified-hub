<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class SendInterviewReminders extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:send-interview-reminders';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send automated reminders for interviews scheduled within the next hour';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $now = now();
        $threshold = $now->copy()->addMinutes(60);

        $upcomingInterviews = \App\Models\Interview::with(['application.applicant', 'scheduler', 'application.job.employer'])
            ->where('status', 'scheduled')
            ->whereNull('reminder_sent_at')
            ->whereBetween('scheduled_at', [$now, $threshold])
            ->get();

        if ($upcomingInterviews->isEmpty()) {
            $this->info('No upcoming interviews requiring reminders.');

            return 0;
        }

        foreach ($upcomingInterviews as $interview) {
            $jobTitle = $interview->application->job->title;
            $applicant = $interview->application->applicant;
            $company = $interview->application->job->employer;
            $time = $interview->scheduled_at->format('h:mm a');

            // Notify Applicant
            $applicant->notify(new \App\Notifications\SystemNotification(
                'Interview Reminder',
                "Your interview for {$jobTitle} is starting at {$time} today.",
                'info',
                '/dashboard/recruitment/interviews',
                'calendar',
                'interviews'
            ));

            // Notify Company
            $company->notify(new \App\Notifications\SystemNotification(
                'Interview Reminder',
                "Upcoming interview for {$jobTitle} with {$applicant->name} starts at {$time}.",
                'info',
                '/dashboard/recruitment/interviews',
                'calendar',
                'interviews'
            ));

            // Mark as sent
            $interview->update(['reminder_sent_at' => now()]);

            $this->info("Reminders sent for interview ID: {$interview->id}");
        }

        return 0;
    }
}
