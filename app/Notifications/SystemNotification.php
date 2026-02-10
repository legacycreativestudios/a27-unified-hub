<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;

class SystemNotification extends Notification implements ShouldBroadcast, ShouldQueue
{
    use Queueable;

    public $title;
    public $message;
    public $type;
    public $link;
    public $icon;
    public $module;

    /**
     * Create a new notification instance.
     *
     * @param string $title
     * @param string $message
     * @param string $type (default: 'info', 'success', 'warning', 'error')
     * @param string|null $link
     * @param string|null $icon (lucide icon name)
     * @param string|null $module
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
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database', 'broadcast'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject($this->title)
            ->markdown('emails.generic', [
                'subject' => $this->title,
                'greeting' => 'Hello ' . $notifiable->name . ',',
                'introLines' => [$this->message],
                'actionText' => $this->link ? 'View Details' : 'Go to Dashboard',
                'actionUrl' => $this->link ? url($this->link) : url('/dashboard'),
                'outroLines' => ['Thank you for being part of our community!']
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
            'id' => $this->id, // Add ID for real-time tracking
            'title' => $this->title,
            'message' => $this->message,
            'type' => $this->type,
            'link' => $this->link,
            'icon' => $this->icon,
            'module' => $this->module,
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
