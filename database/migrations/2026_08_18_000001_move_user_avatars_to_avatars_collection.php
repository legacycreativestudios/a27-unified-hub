<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Move media where path starts with avatars/
        DB::table('media')
            ->where('path', 'like', 'avatars/%')
            ->update(['collection' => 'avatars']);

        // 2. Move media attached in mediables with collection 'avatar' or 'avatars'
        if (Schema::hasTable('mediables')) {
            $mediableIds = DB::table('mediables')
                ->whereIn('collection', ['avatar', 'avatars'])
                ->pluck('media_id')
                ->toArray();

            if (!empty($mediableIds)) {
                DB::table('media')
                    ->whereIn('id', $mediableIds)
                    ->update(['collection' => 'avatars']);
            }
        }

        // 3. Move media where users.avatar matches media.path or media.external_url
        $avatarPaths = DB::table('users')
            ->whereNotNull('avatar')
            ->pluck('avatar')
            ->filter()
            ->toArray();

        if (!empty($avatarPaths)) {
            DB::table('media')
                ->where(function ($query) use ($avatarPaths) {
                    $query->whereIn('path', $avatarPaths)
                          ->orWhereIn('external_url', $avatarPaths);
                })
                ->update(['collection' => 'avatars']);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Intentionally left blank as moving back to default would mix avatars with general files
    }
};
