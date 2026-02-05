<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;

class BookingConfirmed extends Notification implements ShouldBroadcast, ShouldQueue
{
    use Queueable;

    public $module; // 'cleaning' or 'design'
    public $booking;
    public $serviceName;

    /**
     * Create a new notification instance.
     */
    public function __construct(string $module, $booking, string $serviceName)
    {
        $this->module = $module;
        $this->booking = $booking;
        $this->serviceName = $serviceName;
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
        $date = \Illuminate\Support\Carbon::parse($this->booking->date ?? $this->booking->preferred_date)->format('M d, Y');
        $moduleLabel = ucfirst($this->module);
        
        $title = "{$moduleLabel} Booking Confirmed: {$this->serviceName}";

        return (new MailMessage)
            ->subject($title)
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line("Your booking for {$this->serviceName} has been confirmed for {$date}.")
            ->line("Address: {$this->booking->address}, {$this->booking->city}, {$this->booking->state}")
            ->action('View Booking Details', url("/dashboard/{$this->module}/" . ($this->module === 'cleaning' ? 'my-bookings' : 'my-projects')))
            ->line('Thank you for choosing our services!');
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        $date = \Illuminate\Support\Carbon::parse($this->booking->date ?? $this->booking->preferred_date)->format('M d, Y');
        $moduleLabel = ucfirst($this->module);

        return [
            'id' => $this->id,
            'title' => "{$moduleLabel} Confirmed",
            'message' => "Your {$this->serviceName} is set for {$date}.",
            'type' => 'success',
            'link' => "/dashboard/{$this->module}/" . ($this->module === 'cleaning' ? 'my-bookings' : 'my-projects'),
            'icon' => $this->module === 'cleaning' ? 'calendar' : 'palette',
            'module' => $this->module,
            'booking_id' => $this->booking->id,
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
