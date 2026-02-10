<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use App\Models\JobListing;
use App\Models\JobApplication;

class JobApplicationSubmitted extends Notification implements ShouldBroadcast, ShouldQueue
{
    use Queueable;

    public $job;
    public $application;
    public $recipientType; // 'candidate' or 'employer'

    /**
     * Create a new notification instance.
     */
    public function __construct(JobListing $job, JobApplication $application, string $recipientType)
    {
        $this->job = $job;
        $this->application = $application;
        $this->recipientType = $recipientType;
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
        $title = $this->recipientType === 'candidate' 
            ? "Application Received: {$this->job->title}" 
            : "New Application for {$this->job->title}";

        $message = $this->recipientType === 'candidate'
            ? "Thank you for applying for the {$this->job->title} position. We have received your application and will review it shortly."
            : "A new candidate has applied for your job posting: {$this->job->title}.";

        $url = $this->recipientType === 'candidate'
            ? url("/dashboard/recruitment/applications")
            : url("/dashboard/recruitment/employer/applications/{$this->application->id}");

        return (new MailMessage)
            ->subject($title)
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line($message)
            ->action('View Application', $url)
            ->line('Thank you for using our application!');
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        $title = $this->recipientType === 'candidate' 
            ? "Application Received" 
            : "New Application";

        $message = $this->recipientType === 'candidate'
            ? "You applied for {$this->job->title}"
            : "New candidate for {$this->job->title}";

        $link = $this->recipientType === 'candidate'
            ? "/dashboard/recruitment/applications"
            : "/dashboard/recruitment/employer/applications/{$this->application->id}";

        return [
            'id' => $this->id,
            'title' => $title,
            'message' => $message,
            'type' => 'success',
            'link' => $link,
            'icon' => 'briefcase',
            'module' => 'recruitment',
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
