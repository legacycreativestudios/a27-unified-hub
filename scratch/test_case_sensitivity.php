<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\DB;

$search = 'staff';
echo "Searching for '$search'...\n";

$count1 = User::where('name', 'like', "%{$search}%")->count();
echo "Standard LIKE count: $count1\n";

$count2 = User::whereRaw('LOWER(name) LIKE ?', ["%".strtolower($search)."%"])->count();
echo "LOWER LIKE count: $count2\n";

$users = User::where('name', 'like', '%Staff%')->take(5)->get(['id', 'name']);
foreach($users as $u) {
    echo "Found: {$u->name}\n";
}
