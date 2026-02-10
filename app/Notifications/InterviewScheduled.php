<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use App\Models\Interview;

class InterviewScheduled extends Notification implements ShouldBroadcast, ShouldQueue
{
    use Queueable;

    public $interview;
    public $type; // 'scheduled' or 'updated'

    /**
     * Create a new notification instance.
     */
    public function __construct(Interview $interview, string $type = 'scheduled')
    {
        $this->interview = $interview;
        $this->type = $type;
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
        $jobTitle = $this->interview->application->job->title;
        $date = \Illuminate\Support\Carbon::parse($this->interview->scheduled_at)->format('M d, Y @ h:i A');
        
        $title = $this->type === 'scheduled' 
            ? "Interview Scheduled: {$jobTitle}" 
            : "Interview Updated: {$jobTitle}";

        $message = $this->type === 'scheduled'
            ? "An interview has been scheduled for the {$jobTitle} position."
            : "The interview details for the {$jobTitle} position have been updated.";

        $locationLabel = $this->interview->type === 'video' ? 'Meeting Link' : 'Location';
        $locationValue = $this->interview->type === 'video' 
            ? ($this->interview->meeting_link ?? $this->interview->location) 
            : $this->interview->location;

        $url = $notifiable->isCompany() 
            ? url("/dashboard/recruitment/employer/interviews")
            : url("/dashboard/recruitment/interviews");

        return (new MailMessage)
            ->subject($title)
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line($message)
            ->line("Date: {$date}")
            ->line("Type: " . ucfirst($this->interview->type))
            ->line("{$locationLabel}: {$locationValue}")
            ->action('View Interview Details', $url)
            ->line('Please be punctual and prepared. Good luck!');
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        $jobTitle = $this->interview->application->job->title;
        $date = \Illuminate\Support\Carbon::parse($this->interview->scheduled_at)->diffForHumans();
        
        $title = $this->type === 'scheduled' ? "Interview Invitation" : "Interview Updated";
        $message = $this->type === 'scheduled'
            ? "Interview for {$jobTitle} is set for {$date}."
            : "Interview for {$jobTitle} has been updated.";

        $link = $notifiable->isCompany()
            ? "/dashboard/recruitment/employer/interviews"
            : "/dashboard/recruitment/interviews";

        return [
            'id' => $this->id,
            'title' => $title,
            'message' => $message,
            'type' => $this->type === 'scheduled' ? 'info' : 'warning',
            'link' => $link,
            'icon' => 'calendar',
            'module' => 'recruitment',
            'interview_id' => $this->interview->id,
            'job_id' => $this->interview->application->job_id,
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
