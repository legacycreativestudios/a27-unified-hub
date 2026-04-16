<?php

namespace App\Notifications;

use App\Models\JobApplication;
use App\Models\JobListing;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ApplicationStatusChanged extends Notification implements ShouldBroadcast, ShouldQueue
{
    use Queueable;

    public $job;

    public $application;

    public $status;

    /**
     * Create a new notification instance.
     */
    public function __construct(JobListing $job, JobApplication $application, string $status)
    {
        $this->job = $job;
        $this->application = $application;
        $this->status = $status;
    }

    /**
     * Get the notification's delivery channels.
     */
    public function via(object $notifiable): array
    {
        return ['database', 'broadcast', 'mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $statusLabels = [
            'reviewed' => 'is being reviewed',
            'shortlisted' => 'has been shortlisted!',
            'interviewed' => 'has been scheduled for an interview',
            'offered' => 'has received a job offer!',
            'hired' => 'has been successful - You\'re Hired!',
            'rejected' => 'was not successful this time',
        ];

        $label = $statusLabels[$this->status] ?? "status has been updated to {$this->status}";
        $subject = "Application Update: {$this->job->title}";
        $message = "Your application for the position of <strong>{$this->job->title}</strong> {$label}.";

        if ($this->status === 'shortlisted' || $this->status === 'offered') {
            $message .= '<br><br>Please log in to your dashboard to see the next steps.';
        }

        return (new MailMessage)
            ->subject($subject)
            ->view('emails.application-status', [
                'candidateName' => $notifiable->name,
                'jobTitle' => $this->job->title,
                'companyName' => $this->job->employer->company_name ?? $this->job->employer->name,
                'status' => $this->status,
                'message' => $message,
                'url' => url('/dashboard/recruitment/applications'),
            ]);
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        $titles = [
            'reviewed' => 'Application Reviewed',
            'shortlisted' => 'You\'re Shortlisted!',
            'interviewed' => 'Interview Scheduled',
            'offered' => 'Job Offer Received',
            'hired' => 'Hired!',
            'rejected' => 'Application Status Update',
        ];

        $messages = [
            'reviewed' => "Your application for {$this->job->title} is being reviewed.",
            'shortlisted' => "Great news! You've been shortlisted for {$this->job->title}.",
            'interviewed' => "An interview for {$this->job->title} has been scheduled.",
            'offered' => "Congratulations! You received an offer for {$this->job->title}.",
            'hired' => "Welcome aboard! You've been hired for {$this->job->title}.",
            'rejected' => "Thank you for applying for {$this->job->title}. Unfortunately, we won't be moving forward.",
        ];

        $types = [
            'shortlisted' => 'success',
            'offered' => 'success',
            'hired' => 'success',
            'rejected' => 'error',
            'reviewed' => 'info',
            'interviewed' => 'info',
        ];

        return [
            'id' => $this->id,
            'title' => $titles[$this->status] ?? 'Application Update',
            'message' => $messages[$this->status] ?? "Your application status for {$this->job->title} has been updated.",
            'type' => $types[$this->status] ?? 'info',
            'link' => '/dashboard/recruitment/applications',
            'icon' => $this->status === 'rejected' ? 'user-x' : 'briefcase',
            'module' => 'recruitment',
            'status' => $this->status,
            'job_id' => $this->job->id,
            'application_id' => $this->application->id,
            'is_read' => false,
            'created_at' => now()->diffForHumans(),
            'timestamp' => now()->toISOString(),
        ];
    }

    /**
     * Get the broadcast representation of the notification.
     */
    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage($this->toArray($notifiable));
    }
}
