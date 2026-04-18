@extends('emails.layouts.master')

@section('hero-icon')
    <div style="font-size: 32px; line-height: 72px;">📋</div>
@endsection

@section('hero-title', 'Application Update')

@section('content')
    <p>Hello <strong>{{ $candidateName }}</strong>,</p>
    
    <p>There has been an update to your application for the position of <strong>{{ $jobTitle }}</strong> at <strong>{{ $companyName }}</strong>.</p>

    <div style="background-color: #f8fafc; border-radius: 8px; padding: 24px; margin: 32px 0; border-left: 4px solid #73003e; border: 1px solid #e2e8f0;">
        <p style="margin: 0; font-weight: 700; color: #1e293b; font-size: 18px;">Current Status: {{ ucfirst($status) }}</p>
    </div>

    @if(!empty($statusMessage))
        <p>{!! nl2br(e($statusMessage)) !!}</p>
    @endif

    <div class="button-container">
        <a href="{{ config('app.url') . '/dashboard/recruitment/applications' }}" class="button">Track Application</a>
    </div>

    <p>We appreciate your interest in joining the team and will keep you posted on any further developments.</p>
@endsection
