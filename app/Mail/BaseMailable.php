<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

abstract class BaseMailable extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /**
     * The number of times the queued job may be attempted.
     *
     * @var int
     */
    public $tries = 3;

    /**
     * The number of seconds to wait before retrying the job.
     *
     * @var int
     */
    public $backoff = 60;

    /**
     * The number of seconds the job can run before timing out.
     *
     * @var int
     */
    public $timeout = 30;

    /**
     * Get the middleware the job should pass through.
     *
     * @return array
     */
    public function middleware()
    {
        return [new \Illuminate\Queue\Middleware\RateLimited('emails')];
    }

    /**
     * Get the tags that should be assigned to the job.
     *
     * @return array
     */
    public function tags()
    {
        return ['mail', 'type:'.class_basename($this)];
    }

    /**
     * Handle a job failure.
     *
     * @return void
     */
    public function failed(\Throwable $exception)
    {
        // We can't easily access the Message-ID here because it might not have been generated
        // if the failure happened before sending.
        // OR if it was generated, we need to know it.

        // However, we can try to log a "Failed" status if we can identify the log entry.
        // Since we don't have the ID easily, we'll log a new "Job Failed" entry
        // allowing the admin to see the issue.

        \App\Models\EmailLog::create([
            'recipient' => 'Queue Job Failed', // Specific recipient hard to get safely if not stored
            'subject' => 'Job Failed: '.class_basename($this),
            'status' => 'failed',
            'error_message' => $exception->getMessage(),
            'payload' => [
                'trace' => substr($exception->getTraceAsString(), 0, 2000), // Truncate to prevent huge payloads
                'mailable' => class_basename($this),
                'exception_class' => get_class($exception),
            ],
        ]);
    }
}
