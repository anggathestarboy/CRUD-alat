<?php

namespace App\Http\Controllers;

use Iterator;
use App\Models\Alat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;



class AlatController extends Controller
{
    public function index()  {
     try {
    $alat = Alat::all();

    if ($alat->isEmpty() ) {
        return response()->json([
            'success' => false,
            'message' => 'Successfully get alat data',
            'data' => null,
        ], 404);
    }

    

    return response()->json([
        'success' => true,
        'message' => 'Successfully get alat data',
        'data' => $alat,

    ], 200);

} catch (\Exception $e) {
    return response()->json([
        'success' => false,
        'message' => 'There error in Internal Server',
        'data' => null,
        'errors' => $e->getMessage() 
    ], 500);
}

    }


    public function store(Request $request) {
        $data = $request->validate([
            'alat_nama' => 'required',
            'alat_deskripsi' => 'required',
            'alat_hargaperhari' => 'required',
            'alat_stock' => 'required',
              'alat_gambar' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',

        ]);


         if ($request->hasFile('alat_gambar')) {
                $path = $request->file('alat_gambar')->store('alat', 'public');
                $data['alat_gambar'] = $path;
            }



        Alat::create($data);
        return response()->json($data);
    }


   public function update(Request $request, $id)
{
    try {
        $alat = Alat::find($id);

        if (!$alat) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak ditemukan'
            ], 404);
        }

  
        $alat->alat_nama = $request->alat_nama;
        $alat->alat_deskripsi = $request->alat_deskripsi;
        $alat->alat_hargaperhari = $request->alat_hargaperhari;
        $alat->alat_stock = $request->alat_stock;


        if ($request->hasFile('alat_gambar')) {
            $file = $request->file('alat_gambar');
            $path = $file->store('alat', 'public');
            $alat->alat_gambar = $path;
        }

        $alat->save();

        return response()->json([
            'success' => true,
            'message' => 'Data alat berhasil diperbarui',
            'data' => $alat
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Gagal memperbarui data: ' . $e->getMessage()
        ], 500);
    }
}



    public function delete(Alat $alat) {

            if ($alat->alat_gambar && Storage::disk('public')->exists($alat->alat_gambar)) {
                Storage::disk('public')->delete($alat->alat_gambar);
            }
        $alat->delete();
        return response()->json("berhasil Di hapus");
    }
}
