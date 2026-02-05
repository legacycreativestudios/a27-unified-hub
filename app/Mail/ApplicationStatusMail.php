<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ApplicationStatusMail extends BaseMailable
{
    // Traits extracted to BaseMailable

    /**
     * Create a new message instance.
     */
    public function __construct(
        public \App\Models\JobApplication $application
    ) {}

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Update on your application for ' . $this->application->job->title,
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.application-status', // Changed from markdown to view
            with: [
                'status' => $this->application->status,
                'candidateName' => $this->application->applicant->name,
                'jobTitle' => $this->application->job->title,
                'companyName' => $this->application->job->employer->company_name ?? $this->application->job->employer->name,
            ],
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
