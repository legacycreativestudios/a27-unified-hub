<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use App\Models\Property;
use App\Models\PropertyInquiry;

class PropertyInquiryReceived extends Notification implements ShouldBroadcast, ShouldQueue
{
    use Queueable;

    public $property;
    public $inquiry;
    public $recipientType; // 'agent' or 'user'

    /**
     * Create a new notification instance.
     */
    public function __construct(Property $property, PropertyInquiry $inquiry, string $recipientType)
    {
        $this->property = $property;
        $this->inquiry = $inquiry;
        $this->recipientType = $recipientType;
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
        $title = $this->recipientType === 'agent' 
            ? "New Inquiry for {$this->property->title}" 
            : "Inquiry Sent: {$this->property->title}";

        $message = $this->recipientType === 'agent'
            ? "A user is interested in your property: {$this->property->title}. Message: {$this->inquiry->message}"
            : "Your inquiry about {$this->property->title} has been received. The agent will contact you shortly.";

        $url = $this->recipientType === 'agent'
            ? url("/dashboard/admin/real-estate/inquiries")
            : url("/dashboard/real-estate/inquiries");

        return (new MailMessage)
            ->subject($title)
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line($message)
            ->action('View Inquiry', $url)
            ->line('Thank you for using our application!');
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        $title = $this->recipientType === 'agent' ? "New Property Inquiry" : "Inquiry Sent";
        $message = $this->recipientType === 'agent'
            ? "A user inquired about {$this->property->title}"
            : "Your inquiry about {$this->property->title} was sent.";

        $link = $this->recipientType === 'agent'
            ? "/dashboard/admin/real-estate/inquiries"
            : "/dashboard/real-estate/inquiries";

        return [
            'id' => $this->id,
            'title' => $title,
            'message' => $message,
            'type' => 'info',
            'link' => $link,
            'icon' => 'home',
            'module' => 'real-estate',
            'property_id' => $this->property->id,
            'inquiry_id' => $this->inquiry->id,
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
