<?php

/*
| CORS for the API.
| FRONTEND_URL: comma-separated list of allowed origins,
|   e.g. "https://your-site.vercel.app,http://localhost:5173".
| FRONTEND_URL_PATTERN: optional regex for extra origins (e.g. Vercel preview URLs),
|   e.g. "#^https://your-project-[a-z0-9-]+\.vercel\.app$#".
*/

$origins = array_values(array_filter(array_map(
    fn ($o) => rtrim(trim($o), '/'),
    explode(',', (string) env('FRONTEND_URL', 'http://localhost:5173'))
)));

return [
    'paths' => ['api/*'],

    'allowed_methods' => ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],

    'allowed_origins' => $origins,

    'allowed_origins_patterns' => array_filter([env('FRONTEND_URL_PATTERN')]),

    'allowed_headers' => ['Accept', 'Authorization', 'Content-Type'],

    'exposed_headers' => [],

    'max_age' => 86400,

    'supports_credentials' => false,
];
