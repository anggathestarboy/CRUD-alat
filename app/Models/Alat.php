<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Alat extends Model
{
    use HasFactory;
    protected $table = "alat";

    protected $fillable = ['alat_nama', 'alat_deskripsi', 'alat_hargaperhari', 'alat_stock', 'alat_gambar'];
}
