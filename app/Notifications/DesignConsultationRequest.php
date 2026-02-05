<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use App\Models\DesignProject;

class DesignConsultationRequest extends Notification implements ShouldBroadcast, ShouldQueue
{
    use Queueable;

    public $project;

    /**
     * Create a new notification instance.
     */
    public function __construct(DesignProject $project)
    {
        $this->project = $project;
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
        $user = $this->project->user;
        $date = \Illuminate\Support\Carbon::parse($this->project->preferred_date)->format('M d, Y');
        
        return (new MailMessage)
            ->subject("New Design Consultation Request")
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line("A new design consultation has been requested by {$user->name}.")
            ->line("Preferred Date: {$date}")
            ->line("Style Preference: {$this->project->style_preference}")
            ->action('View Project Details', url("/dashboard/staff/moderation/design/{$this->project->id}"))
            ->line('Please review and assign a designer.');
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        $user = $this->project->user;
        return [
            'id' => $this->id,
            'title' => "New Consultation Request",
            'message' => "{$user->name} requested a design consultation.",
            'type' => 'info',
            'link' => "/dashboard/staff/moderation",
            'icon' => 'palette',
            'module' => 'design',
            'project_id' => $this->project->id,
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
