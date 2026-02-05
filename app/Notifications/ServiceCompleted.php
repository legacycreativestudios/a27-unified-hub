<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;

class ServiceCompleted extends Notification implements ShouldBroadcast, ShouldQueue
{
    use Queueable;

    public $module; // 'cleaning' or 'design'
    public $item;
    public $serviceName;

    /**
     * Create a new notification instance.
     */
    public function __construct(string $module, $item, string $serviceName)
    {
        $this->module = $module;
        $this->item = $item;
        $this->serviceName = $serviceName;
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
        $moduleLabel = ucfirst($this->module);
        
        return (new MailMessage)
            ->subject("Service Completed: {$this->serviceName}")
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line("Great news! Your {$this->serviceName} has been marked as completed.")
            ->line("We hope you are satisfied with our service. Please let us know if you have any feedback.")
            ->action('View Details', url("/dashboard/{$this->module}"))
            ->line('Thank you for choosing us!');
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'id' => $this->id,
            'title' => "Service Completed",
            'message' => "Your {$this->serviceName} has been marked as completed. Thank you!",
            'type' => 'success',
            'link' => "/dashboard/{$this->module}",
            'icon' => 'check-circle',
            'module' => $this->module,
            'item_id' => $this->item->id,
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
