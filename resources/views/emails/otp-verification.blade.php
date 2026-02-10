@extends('emails.layouts.master')

@section('hero-icon')
    <div style="font-size: 32px; line-height: 72px;">🔑</div>
@endsection

@section('hero-title', 'Verification Code')

@section('content')
    <p>Hello,</p>
    
    <p>Your verification code for <strong>{{ config('app.name') }}</strong> is below. Please enter this code on the verification page to continue.</p>

    <div style="background-color: #f8fafc; border-radius: 8px; padding: 32px; text-align: center; margin: 32px 0; border: 1px solid #e2e8f0;">
        <span style="font-size: 42px; font-weight: 800; letter-spacing: 12px; color: #73003e; font-family: monospace;">{{ $otp }}</span>
        <p style="font-size: 14px; color: #64748b; margin: 16px 0 0 0; font-weight: 500;">
            This code will expire in {{ $expiresIn ?? '15' }} minutes.
        </p>
    </div>

    <p>If you did not request this code, please ignore this email or contact our support team if you have concerns.</p>
@endsection
