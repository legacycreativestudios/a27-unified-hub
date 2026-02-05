<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewInquiryNotification extends Notification
{
    use Queueable;

    public $inquiry;

    /**
     * Create a new notification instance.
     */
    public function __construct($inquiry)
    {
        $this->inquiry = $inquiry;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('New Inquiry Received: ' . ucfirst($this->inquiry->type))
            ->greeting('Hello Admin,')
            ->line('A new inquiry has been submitted on the website.')
            ->line('Type: ' . ucfirst($this->inquiry->type))
            ->line('From: ' . ($this->inquiry->name ?? 'Guest'))
            ->line('Email: ' . ($this->inquiry->email ?? 'N/A'))
            ->line('Message: ' . $this->inquiry->message)
            ->action('View Inquiry', url('/dashboard/admin/inquiries/' . $this->inquiry->id))
            ->line('Thank you for using our application!');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'inquiry_id' => $this->inquiry->id,
            'type' => $this->inquiry->type,
            'name' => $this->inquiry->name,
            'email' => $this->inquiry->email,
            'subject' => 'New ' . ucfirst($this->inquiry->type) . ' Inquiry',
            'message' => 'New inquiry from ' . ($this->inquiry->name ?? $this->inquiry->email ?? 'a guest'),
        ];
    }
}
