<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @param  string[]  ...$roles
     * @return mixed
     */
    public function handle(Request $request, Closure $next, ...$roles)
    {
        // Use $request->user() — resolves via the guard already set by auth:sanctum middleware.
        // Auth::user() uses the default 'web' (session) guard and returns null for token auth.
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        // Grouped roles for convenience
        $roleGroups = [
            'faculty' => ['faculty', 'staff', 'coordinator'],
        ];

        $allowedRoles = [];
        foreach ($roles as $role) {
            if (isset($roleGroups[$role])) {
                $allowedRoles = array_merge($allowedRoles, $roleGroups[$role]);
            } else {
                $allowedRoles[] = $role;
            }
        }

        if (!in_array($user->role, $allowedRoles)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        return $next($request);
    }
}
