<?php

namespace App\Notifications;

use App\Models\JobListing;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class JobInvitationReceived extends Notification implements ShouldQueue
{
    use Queueable;

    public $job;

    public $employer;

    /**
     * Create a new notification instance.
     */
    public function __construct(JobListing $job, User $employer)
    {
        $this->job = $job;
        $this->employer = $employer;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Invitation: '.$this->job->title.' at '.$this->employer->company_name)
            ->markdown('emails.job-invitation', [
                'candidate_name' => $notifiable->name,
                'company_name' => $this->employer->company_name,
                'job_title' => $this->job->title,
                'location' => $this->job->location,
                'salary' => $this->formatSalary($this->job),
                'job_type' => $this->job->job_type,
                'action_url' => url('/dashboard/recruitment/invitations'),
                'job_url' => url('/jobs/'.$this->job->slug),
            ]);
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'New Job Invitation',
            'message' => "{$this->employer->company_name} invited you to apply for '{$this->job->title}'",
            'type' => 'success',
            'link' => '/dashboard/recruitment/invitations',
            'icon' => 'briefcase',
            'module' => 'recruitment',
        ];
    }

    protected function formatSalary($job)
    {
        if (! $job->salary_min && ! $job->salary_max) {
            return 'Negotiable';
        }

        $min = $job->salary_min ? '₦'.number_format($job->salary_min) : null;
        $max = $job->salary_max ? '₦'.number_format($job->salary_max) : null;

        if ($min && $max) {
            return "$min - $max";
        }
        if ($min) {
            return "From $min";
        }
        if ($max) {
            return "Up to $max";
        }

        return 'Negotiable';
    }
}
