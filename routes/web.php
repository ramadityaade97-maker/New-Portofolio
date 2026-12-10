<?php

use App\Http\Controllers\PortfolioController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Portfolio
|--------------------------------------------------------------------------
|
| The portfolio is a self-contained static site stored in /portfolio.
| These routes serve it at the application root, both with
| `php artisan serve` and behind Laravel.
|
*/

Route::get('/', [PortfolioController::class, 'index'])->name('portfolio.index');

Route::redirect('/portfolio', '/');

Route::get('/{path}', [PortfolioController::class, 'asset'])
    ->where('path', '(?:css|js|assets)/.+')
    ->name('portfolio.asset');
