<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminController extends Controller
{
    // Admin: create any user (admin, coordinator, faculty, etc.)
    public function createUser(Request $request)
    {
        $validated = $request->validate([
            'name'           => 'required|string',
            'email'          => 'required|email|unique:users',
            'password'       => 'required|string|min:6',
            'role'           => 'required|in:admin,faculty,staff,coordinator,student,guest',
            'student_number' => 'nullable|string|unique:users,student_number',
        ]);
        $validated['password'] = Hash::make($validated['password']);
        $user = User::create($validated);
        return response()->json($user, 201);
    }

    public function users()
    {
        return response()->json(User::select('id', 'name', 'email', 'role', 'created_at')->get());
    }

    public function updateUser(Request $request, $id)
    {
        $user = User::findOrFail($id);
        $validated = $request->validate([
            'name'     => 'sometimes|required|string',
            'email'    => 'sometimes|required|email|unique:users,email,' . $id,
            'role'     => 'sometimes|required|in:admin,faculty,staff,coordinator,student,guest',
            'password' => 'sometimes|nullable|string|min:6',
        ]);
        if (isset($validated['password']) && $validated['password']) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }
        $user->update($validated);
        return response()->json($user);
    }

    public function deleteUser($id)
    {
        $user = User::findOrFail($id);
        $user->delete(); // soft delete
        return response()->json(['message' => 'User archived']);
    }

    public function archivedUsers()
    {
        return response()->json(User::onlyTrashed()->select('id', 'name', 'email', 'role', 'created_at', 'deleted_at')->get());
    }

    public function restoreUser($id)
    {
        $user = User::withTrashed()->findOrFail($id);
        $user->restore();
        return response()->json($user);
    }
}
