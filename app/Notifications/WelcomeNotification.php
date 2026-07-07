<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class WelcomeNotification extends Notification implements ShouldQueue
{
    use Queueable;
    
    /**
     * The number of seconds the job can run before timing out.
     *
     * @var int
     */
    public $timeout = 30;

    /**
     * Get the middleware the job should pass through.
     *
     * @return array
     */
    public function middleware()
    {
        return [new \Illuminate\Queue\Middleware\RateLimited('emails')];
    }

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
        return ['database', 'mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $siteName = \App\Models\Setting::where('key', 'site_name')->value('value') ?? config('app.name');

        return (new MailMessage)
            ->subject("Welcome to {$siteName}!")
            ->view('emails.welcome', [
                'user' => $notifiable,
                'name' => $notifiable->display_name ?? $notifiable->name,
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
}
