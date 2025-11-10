<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AdminEnvAuthController;
use App\Http\Middleware\AdminOnlySession;

Route::get('/', function () {
    if (session('is_admin') === true) {
        return redirect('/admin');
    }
    return redirect('/admin/login');
});

// Admin env-based auth (no users table)
Route::get('/admin/login', [AdminEnvAuthController::class, 'showLogin'])->name('admin.login');
Route::post('/admin/login', [AdminEnvAuthController::class, 'login']);
Route::post('/admin/logout', [AdminEnvAuthController::class, 'logout']);

Route::middleware([AdminOnlySession::class])->group(function () {
    Route::get('/admin', function () {
        return view('students'); // replace with your admin dashboard view
    });
});
