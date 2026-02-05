@extends('emails.layouts.master')

@section('content')
    @if(!empty($greeting))
        <p>{{ $greeting }}</p>
    @else
        <p>Hello,</p>
    @endif

    @foreach($introLines ?? [] as $line)
        <p>{!! $line !!}</p>
    @endforeach

    @if(!empty($actionText) && !empty($actionUrl))
        <div style="text-align: center;">
            <a href="{{ $actionUrl }}" class="button">{{ $actionText }}</a>
        </div>
    @endif

    @foreach($outroLines ?? [] as $line)
        <p>{!! $line !!}</p>
    @endforeach
@endsection
