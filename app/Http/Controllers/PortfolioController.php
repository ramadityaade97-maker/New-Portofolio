<?php

namespace App\Http\Controllers;

use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PortfolioController extends Controller
{
    /**
     * Explicit MIME map so CSS, JS and SVG are served with correct types.
     *
     * @var array<string, string>
     */
    private const CONTENT_TYPES = [
        'html' => 'text/html; charset=UTF-8',
        'css' => 'text/css; charset=UTF-8',
        'js' => 'text/javascript; charset=UTF-8',
        'json' => 'application/json; charset=UTF-8',
        'svg' => 'image/svg+xml',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'webp' => 'image/webp',
        'ico' => 'image/x-icon',
        'woff' => 'font/woff',
        'woff2' => 'font/woff2',
    ];

    /**
     * Serve the portfolio landing page.
     */
    public function index(): BinaryFileResponse
    {
        return $this->file('index.html');
    }

    /**
     * Serve the portfolio's CSS, JavaScript and assets.
     */
    public function asset(string $path): BinaryFileResponse
    {
        abort_unless(
            preg_match('#^(?:css|js|assets)/[A-Za-z0-9._/-]+$#', $path) === 1,
            404
        );

        return $this->file($path);
    }

    /**
     * Resolve a file inside /portfolio without allowing path traversal.
     */
    private function file(string $relativePath): BinaryFileResponse
    {
        $base = realpath(base_path('portfolio'));

        abort_if($base === false, 404);

        $file = realpath($base.DIRECTORY_SEPARATOR.$relativePath);

        abort_if($file === false, 404);

        $withinPortfolio = str_starts_with(
            strtolower($file),
            strtolower($base).DIRECTORY_SEPARATOR
        );

        abort_unless($withinPortfolio && is_file($file), 404);

        $extension = strtolower(pathinfo($file, PATHINFO_EXTENSION));

        return response()->file(
            $file,
            isset(self::CONTENT_TYPES[$extension])
                ? ['Content-Type' => self::CONTENT_TYPES[$extension]]
                : []
        );
    }
}
