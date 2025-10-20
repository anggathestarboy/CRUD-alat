<?php

use App\Http\Controllers\AlatController;
use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;



Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);


Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
     Route::get('/alat', [AlatController::class, 'index']);
    Route::post('/alat/store', [AlatController::class, 'store']);
    Route::post('/alat/update/{id}', [AlatController::class, 'update']);
    Route::delete('/alat/{id}', [AlatController::class, 'destroy']);

});