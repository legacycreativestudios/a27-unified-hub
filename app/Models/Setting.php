<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = ['key', 'value', 'type', 'group', 'label', 'description'];

    public static function getValue(string $key, $default = null)
    {
        try {
            $setting = self::where('key', $key)->first();
            if (! $setting) {
                return $default;
            }

            return match ($setting->type) {
                'integer' => (int) $setting->value,
                'boolean' => (bool) $setting->value,
                'json' => json_decode($setting->value, true),
                default => $setting->value,
            };
        } catch (\Throwable $e) {
            return $default;
        }
    }

    public static function allMapped()
    {
        try {
            return self::all()->pluck('value', 'key');
        } catch (\Throwable $e) {
            return collect();
        }
    }
}
