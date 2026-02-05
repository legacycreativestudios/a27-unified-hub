<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use App\Models\Property;

class PropertyStatusUpdate extends Notification implements ShouldBroadcast, ShouldQueue
{
    use Queueable;

    public $property;
    public $oldStatus;
    public $newStatus;

    /**
     * Create a new notification instance.
     */
    public function __construct(Property $property, string $oldStatus, string $newStatus)
    {
        $this->property = $property;
        $this->oldStatus = $oldStatus;
        $this->newStatus = $newStatus;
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
        $statusLabels = [
            'sold' => 'has been SOLD',
            'rented' => 'has been rented out',
            'available' => 'is back on the market!',
            'unavailable' => 'is no longer available',
        ];

        $label = $statusLabels[$this->newStatus] ?? "status has changed to {$this->newStatus}";
        $subject = "Update on Property: {$this->property->title}";

        return (new MailMessage)
            ->subject($subject)
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line("The property you were interested in, {$this->property->title}, {$label}.")
            ->action('View Alternatives', url("/dashboard/real-estate/properties"))
            ->line('Thank you for using our application!');
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        $titles = [
            'sold' => 'Property Sold',
            'rented' => 'Property Rented',
            'available' => 'Property Available Again',
            'unavailable' => 'Listing Removed',
        ];

        return [
            'id' => $this->id,
            'title' => $titles[$this->newStatus] ?? 'Property Update',
            'message' => "The status of {$this->property->title} is now " . ucfirst($this->newStatus) . ".",
            'type' => $this->newStatus === 'available' ? 'success' : 'info',
            'link' => "/dashboard/real-estate/properties",
            'icon' => 'home',
            'module' => 'real-estate',
            'property_id' => $this->property->id,
            'status' => $this->newStatus,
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
