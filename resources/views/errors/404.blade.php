@extends('errors.layout')

@section('title', 'Page Not Found')
@section('code', '404')

@section('icon')
<svg class="w-24 h-24 text-blue-400 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
</svg>
@endsection

@section('message', 'The page you are looking for does not exist or has been moved to a new location.')
