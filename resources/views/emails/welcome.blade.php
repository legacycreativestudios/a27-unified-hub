@extends('emails.layouts.master')

@section('hero-icon')
    <img src="{{ asset('assets/icons/welcome-hand.png') }}" alt="Welcome">
@endsection

@section('hero-title', 'Welcome to ' . $siteName)

@section('content')
    <p>Hi {{ $name }},</p>
    
    <p>We're thrilled to have you join <strong>{{ $siteName }}</strong>! Your account has been successfully created and you're now part of our community.</p>

    <p>With your new account, you can:</p>
    <ul style="color: #555555; margin-bottom: 25px;">
        <li style="margin-bottom: 10px;">Access your personalized dashboard</li>
        <li style="margin-bottom: 10px;">Manage your profile and preferences</li>
        <li style="margin-bottom: 10px;">Explore and use all our features</li>
    </ul>

    <div class="button-container">
        <a href="{{ $dashboardUrl }}" class="button">
            Go to Dashboard
        </a>
    </div>

    <p>If you have any questions or need assistance getting started, don't hesitate to reach out to our support team.</p>

    <p style="color: #374151;">
        Best regards,<br>
        <strong>The {{ $siteName ?? config('app.name') }} Team</strong>
    </p>
@endsection
