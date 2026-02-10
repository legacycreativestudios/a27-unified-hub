@extends('emails.layouts.master')

@section('hero-icon')
    <div style="font-size: 32px; line-height: 72px;">📰</div>
@endsection

@section('hero-title', $title ?? 'Newsletter')

@section('content')
    <p>Hello <strong>{{ $name }}</strong>,</p>
    
    <div>
        {!! $content !!}
    </div>

    <div class="button-container">
        <a href="{{ config('app.url') . '/dashboard/announcements' }}" class="button">View in Dashboard</a>
    </div>

    <p>Thank you for staying connected with us!</p>
@endsection
