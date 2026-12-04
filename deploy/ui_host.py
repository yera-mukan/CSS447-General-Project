"""Serve the built frontend alongside the existing FastAPI application."""
from pathlib import Path

from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app import app

dist = Path(__file__).resolve().with_name("frontend-dist")


@app.get("/", include_in_schema=False)
@app.get("/login", include_in_schema=False)
@app.get("/register", include_in_schema=False)
@app.get("/profile", include_in_schema=False)
def frontend_page():
    return FileResponse(dist / "index.html", headers={"Cache-Control": "no-cache"})


# Register the static mount last so all backend routes take precedence.
app.mount("/", StaticFiles(directory=dist), name="frontend")
