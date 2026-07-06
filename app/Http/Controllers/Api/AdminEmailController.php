<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmailLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class AdminEmailController extends Controller
{
    /**
     * Display a listing of email logs.
     */
    public function index(Request $request)
    {
        $query = EmailLog::query();

        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('recipient', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%")
                    ->orWhere('template_name', 'like', "%{$search}%");
            });
        }

        $logs = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 20));

        return response()->json($logs);
    }

    /**
     * Display the specified email log.
     */
    public function show($id)
    {
        return EmailLog::findOrFail($id);
    }

    /**
     * Send a test email.
     */
    public function sendTest(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        $recipient = $request->email;
        $title = 'Test Email System';
        $content = 'This is a test email sent from the Admin Email System to verify infrastructure.';

        // Deep Debug Log
        \Illuminate\Support\Facades\Log::info('AdminEmailController: Attempting to send test email', [
            'recipient' => $recipient,
            'config_driver' => config('mail.default'),
            'has_api_key' => !empty(config('mail.mailers.brevo.key')),
        ]);

        try {
            Mail::to($recipient)->send(new \App\Mail\GenericMailable(
                $title,
                [$content],
                'Visit Dashboard',
                config('app.url').'/admin/email-logs'
            ));

            return response()->json([
                'message' => 'Test email sent successfully.',
            ]);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('AdminEmailController: Failed to send.', ['error' => $e->getMessage()]);

            // Update the most recent log entry to failed status
            \App\Models\EmailLog::where('recipient', $recipient)
                ->where('status', 'sending')
                ->where('created_at', '>=', now()->subMinutes(1))
                ->orderBy('created_at', 'desc')
                ->first()
                ?->update([
                    'status' => 'failed',
                    'error_message' => $e->getMessage(),
                ]);

            return response()->json([
                'message' => 'Failed to send test email.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Reset stuck "sending" logs to "failed" status.
     */
    public function resetStuckLogs(Request $request)
    {
        // Mark any email that has been "sending" for more than 60 minutes as failed
        $count = EmailLog::where('status', 'sending')
            ->where('created_at', '<=', now()->subMinutes(60))
            ->update([
                'status' => 'failed',
                'error_message' => 'Processing timeout: The worker likely crashed or timed out while sending this email.',
            ]);

        return response()->json([
            'message' => "Successfully reset {$count} stuck email logs.",
            'count' => $count,
        ]);
    }

    /**
     * Clear email logs.
     */
    public function clear(Request $request)
    {
        $request->validate([
            'retention_days' => 'nullable|integer|min:0',
        ]);

        $retentionDays = $request->get('retention_days', 0);

        if ($retentionDays > 0) {
            $date = now()->subDays($retentionDays);
            $count = EmailLog::where('created_at', '<', $date)->delete();
            $message = "Successfully cleared logs older than {$retentionDays} days ({$count} logs removed).";
        } else {
            $count = EmailLog::query()->delete();
            $message = "Successfully cleared all {$count} email logs.";
        }

        return response()->json([
            'message' => $message,
            'count' => $count,
        ]);
    }
}
