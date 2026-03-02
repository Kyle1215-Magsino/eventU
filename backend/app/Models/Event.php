<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Event extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name', 'description', 'start_time', 'end_time', 'location',
    ];

    public function attendances()
    {
        return $this->hasMany(Attendance::class);
    }
}
