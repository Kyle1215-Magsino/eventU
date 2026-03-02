<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Event;
use App\Models\Student;
use Illuminate\Http\Request;

class FaceController extends Controller
{
    /** Save/update face descriptor(s) for a student.
     *  Accepts either:
     *    { descriptors: [[f,f,…], [f,f,…], [f,f,…]] }  ← preferred (multi-angle)
     *    { descriptor:  [f,f,…] }                       ← legacy (single)
     */
    public function enroll(Request $request, $id)
    {
        if ($request->has('descriptors')) {
            $request->validate([
                'descriptors'     => 'required|array|min:1|max:10',
                'descriptors.*'   => 'required|array|min:128|max:128',
                'descriptors.*.*' => 'numeric',
            ]);
            $payload = $request->descriptors;
        } else {
            $request->validate([
                'descriptor'   => 'required|array|min:128|max:128',
                'descriptor.*' => 'numeric',
            ]);
            $payload = [$request->descriptor]; // wrap single → array for uniform storage
        }

        $student = Student::findOrFail($id);
        $student->update([
            'face_descriptor' => $payload,
            'face_enrolled'   => true,
        ]);

        return response()->json(['message' => 'Face enrolled successfully', 'student' => $student]);
    }

    /** Remove face enrollment */
    public function remove($id)
    {
        $student = Student::findOrFail($id);
        $student->update([
            'face_descriptor' => null,
            'face_enrolled'   => false,
        ]);

        return response()->json(['message' => 'Face enrollment removed']);
    }

    /** Get all students with enrolled faces (returns descriptors for client-side matching) */
    public function getEnrolled()
    {
        $students = Student::where('face_enrolled', true)
            ->select('id', 'name', 'student_number', 'email', 'face_descriptor')
            ->get();

        return response()->json($students);
    }

    /** Record a face-verified attendance check-in */
    public function checkIn(Request $request)
    {
        $request->validate([
            'student_id' => 'required|exists:students,id',
            'event_id'   => 'required|exists:events,id',
        ]);

        // Check for existing check-in today
        $existing = Attendance::where('student_id', $request->student_id)
            ->where('event_id', $request->event_id)
            ->whereDate('check_in_time', now()->toDateString())
            ->first();

        if ($existing) {
            return response()->json([
                'message'    => 'Already checked in',
                'attendance' => $existing,
            ], 200);
        }

        $attendance = Attendance::create([
            'student_id'       => $request->student_id,
            'event_id'         => $request->event_id,
            'check_in_time'    => now(),
            'verified_by_face' => true,
            'verified_by_rfid' => false,
        ]);

        return response()->json([
            'message'    => 'Check-in recorded',
            'attendance' => $attendance->load('student:id,name,student_number'),
        ], 201);
    }
}
