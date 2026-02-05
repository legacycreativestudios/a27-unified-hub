<?php

namespace App\Listeners;

use App\Models\EmailLog;
use Illuminate\Queue\Events\JobFailed;
use Illuminate\Support\Facades\Log;

class LogEmailFailed
{
    /**
     * Handle the queue JobFailed event.
     *
     * This listener catches failed queue jobs that are related to email sending
     * and logs them to the EmailLog table for visibility in the admin panel.
     *
     * @param  JobFailed  $event
     * @return void
     */
    public function handle(JobFailed $event): void
    {
        try {
            $payload = $event->job->payload();
            $jobName = $payload['displayName'] ?? '';

            // Check if the job is mail-related
            $isMailJob = str_contains($jobName, 'App\\Mail') 
                      || str_contains($jobName, 'Illuminate\\Mail')
                      || str_contains($jobName, 'App\\Notifications');

            if (!$isMailJob) {
                return;
            }

            // Extract useful information from the payload
            $connectionName = $event->connectionName;
            $queueName = $event->job->getQueue();
            $exceptionMessage = $event->exception->getMessage();
            $exceptionTrace = $event->exception->getTraceAsString();

            // Try to find a recent "sending" status email log that might match
            // We'll update its status to "failed" if we can identify it
            $recentSendingLog = EmailLog::where('status', 'sending')
                ->where('created_at', '>=', now()->subMinutes(5))
                ->orderBy('created_at', 'desc')
                ->first();

            if ($recentSendingLog) {
                // Update the most recent "sending" log to "failed"
                $recentSendingLog->update([
                    'status' => 'failed',
                    'error_message' => $exceptionMessage,
                    'payload' => array_merge($recentSendingLog->payload ?? [], [
                        'exception_trace' => substr($exceptionTrace, 0, 2000),
                        'queue' => $queueName,
                        'connection' => $connectionName,
                    ]),
                ]);

                Log::warning("LogEmailFailed: Updated EmailLog #{$recentSendingLog->id} to 'failed'", [
                    'job' => $jobName,
                    'error' => $exceptionMessage,
                ]);
            } else {
                // No matching log found, create a new failed entry
                EmailLog::create([
                    'recipient' => 'Unknown (Queue Job Failed)',
                    'subject' => 'Mail Job Failed: ' . class_basename($jobName),
                    'status' => 'failed',
                    'error_message' => $exceptionMessage,
                    'payload' => [
                        'job_name' => $jobName,
                        'exception_trace' => substr($exceptionTrace, 0, 2000),
                        'queue' => $queueName,
                        'connection' => $connectionName,
                        'raw_payload' => array_diff_key($payload, ['data' => '']), // Exclude serialized data
                    ],
                ]);

                Log::warning("LogEmailFailed: Created new failed EmailLog entry", [
                    'job' => $jobName,
                    'error' => $exceptionMessage,
                ]);
            }

        } catch (\Exception $e) {
            // Don't let logging failures break the application
            Log::error('LogEmailFailed listener error: ' . $e->getMessage());
        }
    }
}
