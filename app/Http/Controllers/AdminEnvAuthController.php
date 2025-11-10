<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;

class AdminEnvAuthController extends Controller
{
    public function showLogin()
    {
        if (session('is_admin') === true) {
            return Redirect::to('/admin');
        }
        return view('admin.login');
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required','email'],
            'password' => ['required'],
        ]);

        $adminEmail = env('ADMIN_EMAIL');
        $adminPassword = env('ADMIN_PASSWORD');

        if ($adminEmail && $adminPassword && $data['email'] === $adminEmail && $data['password'] === $adminPassword) {
            $request->session()->put('is_admin', true);
            $request->session()->migrate(true);
            return Redirect::intended('/admin');
        }

        return back()->withErrors([
            'email' => 'Invalid admin credentials.',
        ])->onlyInput('email');
    }

    public function logout(Request $request)
    {
        $request->session()->forget('is_admin');
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return Redirect::to('/admin/login');
    }
}
