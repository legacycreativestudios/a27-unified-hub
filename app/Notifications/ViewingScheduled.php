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

class ViewingScheduled extends Notification implements ShouldBroadcast, ShouldQueue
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
        $date = \Illuminate\Support\Carbon::parse($this->inquiry->viewing_date)->format('M d, Y');
        
        $title = $this->recipientType === 'agent' 
            ? "New Viewing Request: {$this->property->title}" 
            : "Viewing Scheduled: {$this->property->title}";

        $message = $this->recipientType === 'agent'
            ? "A user has requested a viewing for {$this->property->title} on {$date}."
            : "Your viewing for {$this->property->title} has been requested for {$date}.";

        $url = $this->recipientType === 'agent'
            ? url("/dashboard/admin/real-estate/inquiries")
            : url("/dashboard/real-estate/inquiries");

        return (new MailMessage)
            ->subject($title)
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line($message)
            ->action('View Details', $url)
            ->line('Thank you for using our application!');
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        $date = \Illuminate\Support\Carbon::parse($this->inquiry->viewing_date)->format('M d, Y');
        $title = $this->recipientType === 'agent' ? "Viewing Request" : "Viewing Scheduled";
        
        $link = $this->recipientType === 'agent'
            ? "/dashboard/admin/real-estate/inquiries"
            : "/dashboard/real-estate/inquiries";

        return [
            'id' => $this->id,
            'title' => $title,
            'message' => "Viewing for {$this->property->title} on {$date}.",
            'type' => 'info',
            'link' => $link,
            'icon' => 'calendar',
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
