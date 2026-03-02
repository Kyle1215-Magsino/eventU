<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // ── Default accounts derived from the study's end-user analysis ──────────
        // 4 authenticated roles identified in the conceptual framework:
        //   admin       → full system control (hardware, users, all events/reports)
        //   coordinator → USG Officer: create events, monitor live attendance, reports
        //   faculty     → Program Officer: oversee assigned events, view/export reports
        //   student     → check-in via RFID/facial recognition, view own history
        // ─────────────────────────────────────────────────────────────────────────
        // Guest/Viewer has NO account — they only browse the public landing page.
        // ─────────────────────────────────────────────────────────────────────────
        // Default password for all accounts: Password@123
        $users = [
            [
                'name'  => 'System Administrator',
                'email' => 'admin@usg.edu',
                'role'  => 'admin',
            ],
            [
                'name'  => 'USG Officer',
                'email' => 'officer@usg.edu',
                'role'  => 'coordinator',
            ],
            [
                'name'  => 'Program Officer',
                'email' => 'faculty@usg.edu',
                'role'  => 'faculty',
            ],
            [
                'name'  => 'Juan dela Cruz',
                'email' => 'student@usg.edu',
                'role'  => 'student',
            ],
        ];

        foreach ($users as $data) {
            User::updateOrCreate(
                ['email' => $data['email']],
                [
                    'name'              => $data['name'],
                    'role'              => $data['role'],
                    'password'          => \Illuminate\Support\Facades\Hash::make('password123'),
                    'email_verified_at' => now(),
                ]
            );
        }
    }
}
