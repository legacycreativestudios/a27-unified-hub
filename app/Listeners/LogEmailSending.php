<?php

namespace App\Listeners;

use App\Models\EmailLog;
use Illuminate\Mail\Events\MessageSending;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Contracts\Queue\ShouldQueue;

class LogEmailSending
{
    /**
     * Handle the event.
     *
     * @param  MessageSending  $event
     * @return void
     */
    public function handle(MessageSending $event)
    {
        try {
            $message = $event->message;
            
            // Generate a persistent tracking ID
            $trackingId = (string) \Illuminate\Support\Str::uuid() . '@' . request()->getHost();
            
            // Add custom header for tracking
            $message->getHeaders()->addTextHeader('X-Unified-Hub-ID', $trackingId);
            
            // Also try to set Message-ID, though it might be overwritten
            $message->getHeaders()->addIdHeader('Message-ID', $trackingId);

            \Illuminate\Support\Facades\Log::debug("LogEmailSending: Tracking ID [{$trackingId}]");

            // Recipient extraction
            $recipients = [];
            foreach ($message->getTo() as $address) {
                $recipients[] = $address->getAddress();
            }

            EmailLog::create([
                'message_id' => $trackingId, // Store our tracking ID
                'recipient' => implode(', ', $recipients),
                'subject' => $message->getSubject(),
                'status' => 'sending',
                'payload' => [
                    'data' => $event->data,
                ],
            ]);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('LogEmailSending Failed: ' . $e->getMessage());
        }
    }
}
