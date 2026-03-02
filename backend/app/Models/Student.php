<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Student extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name', 'student_number', 'email', 'rfid_tag', 'photo', 'role',
        'face_descriptor', 'face_enrolled',
    ];

    protected $casts = [
        'face_descriptor' => 'array',
        'face_enrolled'   => 'boolean',
    ];

    public function attendances()
    {
        return $this->hasMany(Attendance::class);
    }
}
