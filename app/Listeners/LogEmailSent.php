<?php

namespace App\Listeners;

use App\Models\EmailLog;
use Illuminate\Mail\Events\MessageSent;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Contracts\Queue\ShouldQueue;

class LogEmailSent
{
    /**
     * Handle the event.
     *
     * @param  MessageSent  $event
     * @return void
     */
    public function handle(MessageSent $event)
    {
        try {
            $message = $event->message;
            
            $trackingId = null;
            
            // Check for our custom tracking header
            $header = $message->getHeaders()->get('X-Unified-Hub-ID');
            if ($header) {
                $trackingId = $header->getBodyAsString();
            }

            // Fallback to Message-ID if custom header missing (shouldn't happen for new emails)
            if (empty($trackingId)) {
                $msgHeader = $message->getHeaders()->get('Message-ID');
                if ($msgHeader) {
                    $trackingId = trim($msgHeader->getBodyAsString(), '<>');
                }
            }

            \Illuminate\Support\Facades\Log::debug("LogEmailSent: Processing Tracking ID [{$trackingId}]");

            if ($trackingId) {
                // Try to find by the stored tracking ID
                $log = EmailLog::where('message_id', $trackingId)->first();

                if ($log) {
                    $log->update(['status' => 'sent']);
                } else {
                    // Fallback create (only creates new if original send log failed/missing)
                    $recipients = [];
                    foreach ($message->getTo() as $address) {
                        $recipients[] = $address->getAddress();
                    }

                    EmailLog::create([
                        'message_id' => $trackingId,
                        'recipient' => implode(', ', $recipients),
                        'subject' => $message->getSubject(),
                        'status' => 'sent',
                        'payload' => [
                            'data' => $event->data,
                        ],
                    ]);
                }
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('LogEmailSent Failed: ' . $e->getMessage());
        }
    }
}
