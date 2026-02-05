<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;

use App\Models\User;

class UpgradeRequested extends Notification implements ShouldBroadcast
{
    use Queueable;

    public function __construct(public User $user)
    {
    }

    public function via(object $notifiable): array
    {
        return ['mail', 'database', 'broadcast'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('New Account Upgrade Request')
            ->line("{$this->user->name} has requested to upgrade to a Company account.")
            ->line("Company Name: {$this->user->company_name}")
            ->action('Review Request', url('/admin/users?verification_status=pending'))
            ->line('Please review this request in the admin dashboard.');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Upgrade Requested',
            'type' => 'upgrade_request',
            'user_id' => $this->user->id,
            'user_name' => $this->user->name,
            'company_name' => $this->user->company_name,
            'message' => "New upgrade request: {$this->user->company_name}",
        ];
    }

    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage($this->toArray($notifiable));
    }
}
