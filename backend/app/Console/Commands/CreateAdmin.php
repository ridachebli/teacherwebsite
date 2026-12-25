<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class CreateAdmin extends Command
{
    protected $signature = 'app:create-admin {--reset : Also replace the password of an existing admin}';

    protected $description = 'Create the tutor account from ADMIN_EMAIL and ADMIN_PASSWORD';

    public function handle(): int
    {
        $email = Str::lower(trim((string) config('auth.admin.email')));
        $password = (string) config('auth.admin.password');

        if ($email === '' || strlen($password) < 10) {
            $this->warn('Admin not created: set ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters).');

            return self::SUCCESS; // must not stop a deploy
        }

        $user = User::query()->firstOrNew(['email' => $email]);

        if ($user->is_admin && ! $this->option('reset')) {
            $this->info("Admin {$email} already exists.");

            return self::SUCCESS;
        }

        // Someone may have signed up with this email first: replace their password and sessions
        if ($user->exists) {
            $user->apiTokens()->delete();
        }
        $user->name = (string) config('auth.admin.name');
        $user->password = $password;
        $user->is_admin = true;
        $user->save();
        $this->info("Admin {$email} is ready.");

        return self::SUCCESS;
    }
}
