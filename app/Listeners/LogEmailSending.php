<?php

namespace App\Listeners;

use App\Models\EmailLog;
use Illuminate\Mail\Events\MessageSending;

class LogEmailSending
{
    /**
     * Handle the event.
     *
     * @return void
     */
    public function handle(MessageSending $event)
    {
        try {
            $message = $event->message;

            // Generate a persistent tracking ID
            $host = parse_url(config('app.url'), PHP_URL_HOST) ?? 'unified-hub.internal';
            $trackingId = (string) \Illuminate\Support\Str::uuid().'@'.$host;

            // Add custom header for tracking
            $headers = $message->getHeaders();
            $headers->addTextHeader('X-Unified-Hub-ID', $trackingId);

            // Set Message-ID safely
            if ($headers->has('Message-ID')) {
                $headers->remove('Message-ID');
            }
            $headers->addIdHeader('Message-ID', $trackingId);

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
            \Illuminate\Support\Facades\Log::error('LogEmailSending Failed: '.$e->getMessage());
        }
    }
}
