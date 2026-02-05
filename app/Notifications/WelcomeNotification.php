<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;

class WelcomeNotification extends Notification implements ShouldBroadcast, ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct()
    {
        //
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
    public function toMail(object $notifiable): \Illuminate\Mail\Mailable
    {
        $siteName = \App\Models\Setting::where('key', 'site_name')->value('value') ?? config('app.name');
        
        return (new \Illuminate\Mail\Mailable)
            ->subject("Welcome to {$siteName}!")
            ->view('emails.welcome', [
                'name' => $notifiable->name,
                'siteName' => $siteName,
                'dashboardUrl' => url('/dashboard'),
            ]);
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'id' => $this->id,
            'title' => 'Welcome to A27 Unified Hub',
            'message' => 'We are excited to have you join our platform!',
            'type' => 'success',
            'link' => '/dashboard',
            'icon' => 'star',
            'module' => 'system',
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
