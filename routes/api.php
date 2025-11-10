<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\StudentController;

Route::get('/students/list', [StudentController::class, 'index'])->name('api.students.list');
Route::post('/students/add', [StudentController::class, 'add'])->name('api.students.add');
Route::post('/students/update', [StudentController::class, 'update'])->name('api.students.update');
Route::post('/students/delete', [StudentController::class, 'delete'])->name('api.students.delete');
