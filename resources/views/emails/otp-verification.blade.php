@extends('emails.layouts.master')

@section('content')
    <p style="font-size: 16px; color: #374151;">
        Hello,
    </p>
    
    <p>
        Your one-time verification code is:
    </p>

    <div style="text-align: center; margin: 30px 0;">
        <div style="display: inline-block; background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%); padding: 20px 40px; border-radius: 12px; border: 2px dashed #cbd5e1;">
            <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1e293b; font-family: 'Courier New', monospace;">
                {{ $otp }}
            </span>
        </div>
    </div>

    <p style="font-size: 14px; color: #64748b; text-align: center;">
        This code will expire in <strong>{{ $expiresIn ?? '10' }} minutes</strong>.
    </p>

    <div class="divider"></div>

    <p style="font-size: 13px; color: #94a3b8;">
        If you did not request this verification code, please ignore this email.
        Someone may have accidentally entered your email address.
    </p>

    <p style="font-size: 12px; color: #94a3b8; margin-top: 20px;">
        ⚠️ <strong>Security Tip:</strong> Never share this code with anyone. 
        Our team will never ask for your verification code.
    </p>
@endsection
