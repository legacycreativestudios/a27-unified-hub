@extends('errors.layout')

@section('title', 'Access Denied')
@section('code', '403')

@section('icon')
<svg class="w-24 h-24 text-red-500 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m0 0v2m0-2h2m-2 0H10m11 3a9 9 0 11-18 0 9 9 0 0118 0zM12 5v4m0 4h.01"></path>
</svg>
@endsection

@section('message', 'You do not have the required permissions to view this resource. Please contact your administrator if you think this is a mistake.')
