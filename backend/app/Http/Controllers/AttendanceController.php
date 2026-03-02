<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Attendance;

class AttendanceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Attendance::with(['student:id,name,student_number', 'event:id,name'])->get();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'student_id' => 'required|exists:students,id',
            'event_id' => 'required|exists:events,id',
            'check_in_time' => 'nullable|date',
            'check_out_time' => 'nullable|date',
            'location' => 'nullable|string',
            'verified_by_face' => 'boolean',
            'verified_by_rfid' => 'boolean',
        ]);
        $attendance = Attendance::create($validated);
        return response()->json($attendance, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return Attendance::findOrFail($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $attendance = Attendance::findOrFail($id);
        $validated = $request->validate([
            'student_id' => 'sometimes|required|exists:students,id',
            'event_id' => 'sometimes|required|exists:events,id',
            'check_in_time' => 'nullable|date',
            'check_out_time' => 'nullable|date',
            'location' => 'nullable|string',
            'verified_by_face' => 'boolean',
            'verified_by_rfid' => 'boolean',
        ]);
        $attendance->update($validated);
        return response()->json($attendance);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $attendance = Attendance::findOrFail($id);
        $attendance->delete(); // soft delete
        return response()->json(['message' => 'Attendance record archived']);
    }

    public function archived()
    {
        return Attendance::onlyTrashed()->with(['student:id,name,student_number', 'event:id,name'])->get();
    }

    public function restore(string $id)
    {
        $attendance = Attendance::withTrashed()->findOrFail($id);
        $attendance->restore();
        return response()->json($attendance);
    }
}
