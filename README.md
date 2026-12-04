# Document library frontend

Run `npm ci` and `npm run dev -- --host 127.0.0.1 --port 5183`. The development server forwards /api/v1 to the backend supplied in the Postman environment. Set BACKEND_ORIGIN before starting Vite to select another service. The supplied service uses HTTP. Use HTTPS for production credentials and uploads.

For production, build with `npm run build` and route /api/v1 on the frontend origin to the backend. Alternatively configure VITE_API_BASE_URL before building and allow the frontend origin through backend CORS.

Register or sign in to access your documents. The API issues a bearer token kept in session storage. Uploads queue server-side OCR. Search, image review, corrections, retries, export and deletion use the document endpoints. Stars are device-local. Set VITE_API_BASE_URL to an empty string explicitly for the standalone browser OCR demo.
