<x-mail::message>
# {{ $title }}

Hello {{ $name }},

{!! $content !!}

<x-mail::button :url="config('app.url') . '/dashboard/announcements'">
View in Dashboard
</x-mail::button>

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
