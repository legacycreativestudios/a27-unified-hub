@extends('emails.layouts.master')

@section('hero-icon')
    <div style="font-size: 32px; line-height: 72px;">🔔</div>
@endsection

@section('hero-title', $subject ?? 'Notification')

@section('content')
    @if(!empty($greeting))
        <p><strong>{{ $greeting }}</strong></p>
    @else
        <p>Hello,</p>
    @endif

    @foreach($introLines ?? [] as $line)
        <p>{!! $line !!}</p>
    @endforeach

    @if(!empty($actionText) && !empty($actionUrl))
        <div class="button-container">
            <a href="{{ $actionUrl }}" class="button">{{ $actionText }}</a>
        </div>
    @endif

    @foreach($outroLines ?? [] as $line)
        <p>{!! $line !!}</p>
    @endforeach
@endsection
