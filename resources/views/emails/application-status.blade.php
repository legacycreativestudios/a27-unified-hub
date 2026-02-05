@extends('emails.layouts.master')

@section('content')
    <p>Dear {{ $candidateName }},</p>
    
    <p>We are writing to update you on your application for the position of <strong>{{ $jobTitle }}</strong> at <strong>{{ $companyName }}</strong>.</p>
    
    <div style="background-color: #f1f5f9; padding: 15px; border-radius: 6px; margin: 20px 0; text-align: center;">
        <p style="margin: 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #64748b;">Current Status</p>
        <h3 style="margin: 5px 0 0 0; color: #0f172a; font-size: 24px; text-transform: capitalize;">{{ str_replace('_', ' ', $status) }}</h3>
    </div>

    <p>Please log in to your dashboard to view more details.</p>

    <div style="text-align: center;">
        <a href="{{ config('app.url') }}/dashboard" class="button">View Dashboard</a>
    </div>
@endsection
