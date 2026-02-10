@extends('emails.layouts.master')

@section('hero-icon')
    <div style="font-size: 32px; line-height: 72px;">🔐</div>
@endsection

@section('hero-title', 'Retrieve Password')

@section('content')
    <p>Hi <strong>{{ $name ?? 'there' }}</strong>,</p>
    
    <p>You are receiving this email because we received a password reset request for your account. No changes have been made yet.</p>

    <div class="button-container">
        <a href="{{ $resetUrl }}" class="button">Reset Password</a>
    </div>

    <p style="font-size: 14px; color: #64748b;">
        This password reset link will expire in <strong>60 minutes</strong>.
    </p>

    <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #f1f5f9;">
        <p style="font-size: 13px; color: #94a3b8; margin: 0;">
            If you did not request a password reset, no further action is required. Your account remains secure.
        </p>
    </div>

    <div style="margin-top: 24px; font-size: 12px; color: #cbd5e1;">
        <strong>Trouble with the button?</strong> Copy and paste this URL into your browser:<br>
        <a href="{{ $resetUrl }}" style="word-break: break-all; color: #73003e;">{{ $resetUrl }}</a>
    </div>
@endsection
