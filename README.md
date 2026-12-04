# Document library frontend

Run `npm ci` and `npm run dev -- --host 127.0.0.1 --port 5183`. The development server forwards /api/v1 to the backend supplied in the Postman environment. Set BACKEND_ORIGIN before starting Vite to select another service. The supplied service uses HTTP. Use HTTPS for production credentials and uploads.

For production, build with `npm run build` and route /api/v1 on the frontend origin to the backend. Alternatively configure VITE_API_BASE_URL before building and allow the frontend origin through backend CORS.

Register or sign in to access your documents. The API issues a bearer token kept in session storage. Uploads queue server-side OCR. Search, image review, corrections, retries, export and deletion use the document endpoints. Stars are device-local. Set VITE_API_BASE_URL to an empty string explicitly for the standalone browser OCR demo.

## Serve the UI on the backend address

Build the frontend with `npm ci && npm run build`, or unpack the prebuilt release on the API host. The release contains `dist/` and `deploy/`. Set `FRONTEND_DIR` to the absolute path of that directory.

From the existing backend Compose project directory, append the UI override to the Compose files already in use. Preserve the project's existing name, environment file and port configuration. For the repository's default Compose file, the command is

```sh
docker compose --env-file .env -f compose.yaml -f "$FRONTEND_DIR/deploy/compose.ui.yaml" up -d --no-deps api
```

This recreates the API container to load the static files. The library is at `/`, the account screens are at `/login`, `/register` and `/profile`, and Swagger is at `/docs`. Use the site's HTTPS address for real accounts and documents. To roll back, recreate the API with the previous Compose file list and `--force-recreate --no-deps api`.
