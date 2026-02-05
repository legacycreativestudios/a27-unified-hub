@extends('emails.layouts.master')

@section('content')
    <p>Hello {{ $name }},</p>
    
    <h2 style="font-size: 20px; color: #334155; margin-top: 0;">{{ $title }}</h2>
    
    <div style="line-height: 1.6;">
        {!! $content !!}
    </div>
@endsection
