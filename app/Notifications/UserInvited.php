<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;

class UserInvited extends Notification implements ShouldQueue, ShouldBroadcast
{
    use Queueable;

    public $resetUrl;
    public $tempPassword; // Optional, if we were sending it, but we use reset flow

    /**
     * Create a new notification instance.
     */
    public function __construct($resetUrl)
    {
        $this->resetUrl = $resetUrl;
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
            ->subject('Invitation to A27 Unified Hub')
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line('You have been invited to join the A27 Unified Hub.')
            ->line('An account has been created for you. Please click the button below to set your password and access your account.')
            ->action('Set Password & Login', $this->resetUrl)
            ->line('This invitation link will expire in 60 minutes.')
            ->line('If you did not expect this invitation, no further action is required.');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Invitation Information',
            'type' => 'user_invited',
            'message' => 'You have been invited to join A27 Unified Hub.',
            'action_url' => $this->resetUrl,
        ];
    }

    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage($this->toArray($notifiable));
    }
}
