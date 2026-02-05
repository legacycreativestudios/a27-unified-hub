@extends('emails.layouts.master')

@section('content')
    <p style="font-size: 16px; color: #374151;">
        Hello,
    </p>
    
    <p>
        You are receiving this email because we received a password reset request for your account.
    </p>

    <div style="text-align: center; margin: 30px 0;">
        <a href="{{ $resetUrl }}" class="button">
            Reset Password
        </a>
    </div>

    <p style="font-size: 14px; color: #64748b;">
        This password reset link will expire in <strong>60 minutes</strong>.
    </p>

    <div class="divider"></div>

    <p style="font-size: 13px; color: #94a3b8;">
        If you did not request a password reset, no further action is required. 
        Your account is secure.
    </p>

    <p style="font-size: 12px; color: #94a3b8; margin-top: 20px;">
        <strong>Trouble clicking the button?</strong> Copy and paste this URL into your browser:<br>
        <a href="{{ $resetUrl }}" style="color: #2563eb; word-break: break-all;">{{ $resetUrl }}</a>
    </p>
@endsection
