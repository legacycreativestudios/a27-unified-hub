<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class RegistrationOTPNotification extends Notification implements ShouldQueue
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

    protected $token;
    protected $email;

    /**
     * Create a new notification instance.
     */
    public function __construct($token, $email)
    {
        $this->token = $token;
        $this->email = $email;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $frontendUrl = config('app.frontend_url') ?: config('app.url') ?: 'http://localhost:8085';
        $frontendUrl = rtrim($frontendUrl, '/');
        $activationUrl = $frontendUrl.'/register/verify?token='.$this->token.'&email='.urlencode($this->email);

        return (new MailMessage)
            ->subject('Verify Your Email Address')
            ->view('emails.register-activation', [
                'activationUrl' => $activationUrl,
                'expiresIn' => '30',
            ]);
    }
}
