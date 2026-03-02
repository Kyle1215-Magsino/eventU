<?php

namespace App\Http\Controllers;


use Illuminate\Http\Request;
use App\Models\Student;

class StudentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Student::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Treat blank rfid_tag as null so unique constraint allows multiple un-tagged students
        if ($request->rfid_tag === '' || $request->rfid_tag === null) {
            $request->merge(['rfid_tag' => null]);
        }
        $validated = $request->validate([
            'name'           => 'required|string',
            'student_number' => 'required|string|unique:students',
            'email'          => 'required|email|unique:students',
            'rfid_tag'       => 'nullable|string|unique:students',
            'photo'          => 'nullable|string',
            'role'           => 'nullable|in:admin,officer,student',
        ]);
        $student = Student::create($validated);
        return response()->json($student, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return Student::findOrFail($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $student = Student::findOrFail($id);
        if ($request->rfid_tag === '' || $request->rfid_tag === null) {
            $request->merge(['rfid_tag' => null]);
        }
        $validated = $request->validate([
            'name'           => 'sometimes|required|string',
            'student_number' => 'sometimes|required|string|unique:students,student_number,' . $id,
            'email'          => 'sometimes|required|email|unique:students,email,' . $id,
            'rfid_tag'       => 'nullable|string|unique:students,rfid_tag,' . $id,
            'photo'          => 'nullable|string',
            'role'           => 'nullable|in:admin,officer,student',
        ]);
        $student->update($validated);
        return response()->json($student);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $student = Student::findOrFail($id);
        $student->delete(); // soft delete
        return response()->json(['message' => 'Student archived']);
    }

    public function archived()
    {
        return Student::onlyTrashed()->get();
    }

    public function restore(string $id)
    {
        $student = Student::withTrashed()->findOrFail($id);
        $student->restore();
        return response()->json($student);
    }
}
