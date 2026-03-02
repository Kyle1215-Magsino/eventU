<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;


Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Authentication routes (public)
Route::post('register', [App\Http\Controllers\AuthController::class, 'register']);
Route::post('login',    [App\Http\Controllers\AuthController::class, 'login']);

// ── All authenticated routes ──────────────────────────────────────────────────
// Role enforcement is handled by the frontend (role-based dashboard routing).
// The API trusts that auth:sanctum verified the token; additional per-endpoint
// role gates can be added here later as the system grows.
Route::middleware('auth:sanctum')->group(function () {

    // Face routes BEFORE apiResource to prevent 'faces' matching as {student} param
    Route::get('students/faces',          [App\Http\Controllers\FaceController::class, 'getEnrolled']);
    Route::post('students/{id}/face',     [App\Http\Controllers\FaceController::class, 'enroll']);
    Route::delete('students/{id}/face',   [App\Http\Controllers\FaceController::class, 'remove']);
    Route::post('attendance/face-checkin',[App\Http\Controllers\FaceController::class, 'checkIn']);

    // Archived & restore routes BEFORE apiResource to avoid {id} wildcard catching them
    Route::get('students/archived',         [App\Http\Controllers\StudentController::class,    'archived']);
    Route::post('students/{id}/restore',    [App\Http\Controllers\StudentController::class,    'restore']);
    Route::get('events/archived',           [App\Http\Controllers\EventController::class,       'archived']);
    Route::post('events/{id}/restore',      [App\Http\Controllers\EventController::class,       'restore']);
    Route::get('attendances/archived',      [App\Http\Controllers\AttendanceController::class,  'archived']);
    Route::post('attendances/{id}/restore', [App\Http\Controllers\AttendanceController::class,  'restore']);

    Route::apiResource('students',    App\Http\Controllers\StudentController::class);
    Route::apiResource('events',      App\Http\Controllers\EventController::class);
    Route::apiResource('attendances', App\Http\Controllers\AttendanceController::class);

    // Admin-only user management
    Route::middleware('role:admin')->group(function () {
        Route::post('users',             [App\Http\Controllers\AdminController::class, 'createUser']);
        Route::get('users',              [App\Http\Controllers\AdminController::class, 'users']);
        Route::put('users/{id}',         [App\Http\Controllers\AdminController::class, 'updateUser']);
        Route::delete('users/{id}',      [App\Http\Controllers\AdminController::class, 'deleteUser']);
        Route::get('users/archived',     [App\Http\Controllers\AdminController::class, 'archivedUsers']);
        Route::post('users/{id}/restore',[App\Http\Controllers\AdminController::class, 'restoreUser']);
    });
});
