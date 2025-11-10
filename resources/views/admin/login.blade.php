<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Login</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@picocss/pico@2/css/pico.min.css">
</head>
<body>
<main class="container" style="max-width:480px;padding-top:6rem;">
    <article>
        <h2 style="text-align:center;">Admin sign in</h2>
        <form method="POST" action="{{ url('/admin/login') }}">
            @csrf
            <label>Email
                <input type="email" name="email" value="{{ old('email') }}" required autofocus>
            </label>
            @error('email')
            <small style="color:#dc2626;">{{ $message }}</small>
            @enderror
            <label>Password
                <input type="password" name="password" required>
            </label>
            @error('password')
            <small style="color:#dc2626;">{{ $message }}</small>
            @enderror
            <button type="submit" class="contrast">Login</button>
        </form>
    </article>
</main>
</body>
</html>
