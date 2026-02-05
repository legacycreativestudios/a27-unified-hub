<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use App\Models\Invoice;

class InvoiceGenerated extends Notification implements ShouldBroadcast, ShouldQueue
{
    use Queueable;

    public $invoice;

    /**
     * Create a new notification instance.
     */
    public function __construct(Invoice $invoice)
    {
        $this->invoice = $invoice;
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
        $dueDate = $this->invoice->due_date ? $this->invoice->due_date->format('M d, Y') : 'N/A';
        
        return (new MailMessage)
            ->subject("New Invoice Generated: {$this->invoice->invoice_number}")
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line("A new invoice has been generated for your account.")
            ->line("Invoice Number: {$this->invoice->invoice_number}")
            ->line("Total Amount: ₦" . number_format($this->invoice->total, 2))
            ->line("Due Date: {$dueDate}")
            ->action('View Invoice', url("/dashboard/finance/invoices"))
            ->line('Please ensure payment is made before the due date to avoid service disruption.');
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'id' => $this->id,
            'title' => 'New Invoice Generated',
            'message' => "Invoice {$this->invoice->invoice_number} for ₦" . number_format($this->invoice->total, 2) . " is ready.",
            'type' => 'info',
            'link' => '/dashboard/finance/invoices',
            'icon' => 'invoice',
            'module' => 'finance',
            'invoice_id' => $this->invoice->id,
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
