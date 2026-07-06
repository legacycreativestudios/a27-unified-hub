@extends('emails.layouts.master')

@section('hero-icon')
    <div style="font-size: 32px; line-height: 72px;">✨</div>
@endsection

@section('hero-title', 'Verify Your Email')

@section('content')
    <p>Hello,</p>
    
    <p>Thank you for signing up on <strong>{{ config('app.name') }}</strong>! Please verify your email address to complete your registration.</p>

    <div style="text-align: center; margin: 32px 0;">
        <a href="{{ $activationUrl }}" style="background-color: #73003e; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px -1px rgba(115, 0, 62, 0.2);">
            Activate Account
        </a>
    </div>

    <p style="font-size: 13px; color: #64748b; text-align: center;">
        This activation link will expire in {{ $expiresIn ?? '30' }} minutes.
    </p>

    <p style="font-size: 13px; color: #e06c75; text-align: center; margin-top: 8px; font-style: italic;">
        Can't find the email? Please check your Spam or Junk folder.
    </p>

    <p style="font-size: 12px; color: #94a3b8; word-break: break-all; margin-top: 24px;">
        If the button above does not work, copy and paste this URL into your browser:<br>
        <a href="{{ $activationUrl }}" style="color: #73003e;">{{ $activationUrl }}</a>
    </p>
@endsection
