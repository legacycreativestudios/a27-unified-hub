<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;

class UserRoleUpdated extends Notification implements ShouldQueue, ShouldBroadcast
{
    use Queueable;

    private $role;

    /**
     * Create a new notification instance.
     */
    public function __construct(string $role)
    {
        $this->role = $role;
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
        $roleName = ucfirst($this->role);
        
        return (new MailMessage)
            ->subject('Your Account Role Has Been Updated')
            ->greeting("Hello {$notifiable->name},")
            ->line("An administrator has updated your account role on A27 Unified Hub.")
            ->line("Your new role is: **{$roleName}**")
            ->line('Log in to your dashboard to see what features are available to you.')
            ->action('Go to Dashboard', url('/dashboard'))
            ->line('If you did not expect this change, please contact support.');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'id' => $this->id,
            'title' => 'Role Updated',
            'message' => "Your role has been updated to " . ucfirst($this->role),
            'type' => 'info',
            'action_url' => '/dashboard',
            'icon' => 'shield', // using lucide-react name
            'module' => 'system'
        ];
    }

    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage($this->toArray($notifiable));
    }
}
