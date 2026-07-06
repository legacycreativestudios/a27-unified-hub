<?php

namespace App\Mail\Transport;

use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mime\MessageConverter;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class BrevoTransport extends AbstractTransport
{
    protected string $key;

    public function __construct(string $key)
    {
        parent::__construct();
        $this->key = $key;
    }

    protected function doSend(SentMessage $message): void
    {
        $email = MessageConverter::toEmail($message->getOriginalMessage());
        
        $to = [];
        foreach ($email->getTo() as $address) {
            $to[] = [
                'email' => $address->getAddress(),
                'name' => $address->getName() ?: null,
            ];
        }

        $cc = [];
        foreach ($email->getCc() as $address) {
            $cc[] = [
                'email' => $address->getAddress(),
                'name' => $address->getName() ?: null,
            ];
        }

        $bcc = [];
        foreach ($email->getBcc() as $address) {
            $bcc[] = [
                'email' => $address->getAddress(),
                'name' => $address->getName() ?: null,
            ];
        }

        $fromAddress = $email->getFrom()[0] ?? null;
        $sender = $fromAddress ? [
            'email' => $fromAddress->getAddress(),
            'name' => $fromAddress->getName() ?: null,
        ] : null;

        $subject = $email->getSubject();

        $htmlContent = $email->getHtmlBody();
        $textContent = $email->getTextBody();

        $payload = [
            'sender' => $sender,
            'to' => $to,
            'subject' => $subject,
        ];

        if (!empty($cc)) {
            $payload['cc'] = $cc;
        }

        if (!empty($bcc)) {
            $payload['bcc'] = $bcc;
        }

        if ($htmlContent) {
            $payload['htmlContent'] = $htmlContent;
        }

        if ($textContent) {
            $payload['textContent'] = $textContent;
        }

        // Handle attachments if any
        $attachments = [];
        foreach ($email->getAttachments() as $attachment) {
            $headers = $attachment->getPreparedHeaders();
            $filenameHeader = $headers->getHeaderParameter('Content-Disposition', 'filename');
            $filename = $filenameHeader ?: 'attachment';
            
            $attachments[] = [
                'name' => $filename,
                'content' => base64_encode($attachment->getBody()),
            ];
        }

        if (!empty($attachments)) {
            $payload['attachment'] = $attachments;
        }

        // Extract tracking headers if any
        $headers = [];
        $msgHeaders = $email->getHeaders();
        if ($msgHeaders->has('X-Unified-Hub-ID')) {
            $headers['X-Unified-Hub-ID'] = $msgHeaders->get('X-Unified-Hub-ID')->getBodyAsString();
        }

        if (!empty($headers)) {
            $payload['headers'] = $headers;
        }

        Log::debug('Sending email via Brevo API', [
            'to' => $to,
            'subject' => $subject,
        ]);

        $response = Http::withHeaders([
            'api-key' => $this->key,
            'Content-Type' => 'application/json',
            'Accept' => 'application/json',
        ])->post('https://api.brevo.com/v3/smtp/email', $payload);

        if (!$response->successful()) {
            Log::error('Brevo API send failed', [
                'status' => $response->status(),
                'response' => $response->body(),
            ]);
            throw new \Exception('Failed to send email via Brevo API: ' . $response->body());
        }
    }

    public function __toString(): string
    {
        return 'brevo';
    }
}
