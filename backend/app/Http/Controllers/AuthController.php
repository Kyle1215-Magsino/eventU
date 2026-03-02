<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use App\Models\Student;

class AuthController extends Controller
{
    // Public registration — students only
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name'           => 'required|string',
            'email'          => 'required|email|unique:users',
            'password'       => 'required|string|min:6',
            'student_number' => [
                'required',
                'string',
                // Must exist in the students table (pre-enrolled by admin)
                function ($attribute, $value, $fail) {
                    if (!Student::where('student_number', $value)->exists()) {
                        $fail('Student ID not found. Please ensure your ID is registered in the system.');
                    }
                },
                // Must not already be linked to a user account
                'unique:users,student_number',
            ],
        ]);

        $validated['password']       = Hash::make($validated['password']);
        $validated['role']           = 'student'; // always student, never from input

        $user  = User::create($validated);
        $token = $user->createToken('api-token')->plainTextToken;
        return response()->json(['user' => $user, 'token' => $token], 201);
    }

    // User login
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);
        if (!Auth::attempt($credentials)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }
        $user = Auth::user();
        $token = $user->createToken('api-token')->plainTextToken;
        return response()->json([
            'user' => $user,
            'token' => $token,
        ]);
    }
}
