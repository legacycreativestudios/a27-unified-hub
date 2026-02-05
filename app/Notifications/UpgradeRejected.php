<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;

class UpgradeRejected extends Notification implements ShouldBroadcast
{
    use Queueable;

    public function __construct(public string $reason = '')
    {
    }

    public function via(object $notifiable): array
    {
        return ['mail', 'database', 'broadcast'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $mail = (new MailMessage)
            ->subject('Account Upgrade Request Rejected')
            ->line('Your request to upgrade to a Company account has been rejected.');

        if ($this->reason) {
            $mail->line("Reason: {$this->reason}");
        }

        return $mail->line('Please contact support if you believe this is an error.');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Upgrade Rejected',
            'type' => 'upgrade_rejected',
            'message' => 'Your account upgrade request has been rejected.',
            'reason' => $this->reason,
        ];
    }

    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage($this->toArray($notifiable));
    }
}
