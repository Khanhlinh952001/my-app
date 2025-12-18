<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Symfony\Component\HttpFoundation\Response;

class ForceHttps
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Force HTTPS URLs when APP_URL uses HTTPS
        if (str_starts_with(config('app.url', 'http://localhost'), 'https://')) {
            URL::forceScheme('https');
        }

        return $next($request);
    }
}
