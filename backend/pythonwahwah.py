import os
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Drive API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Tighten to your frontend origin before production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class DrivePostRequest(BaseModel):
    name: str
    content: str
    mime_type: str = "text/plain"


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/auth/callback")
def auth_callback(code: str | None = None, state: str | None = None):
    if not code:
        raise HTTPException(status_code=400, detail="Missing OAuth code")
    # Exchange `code` for access + refresh tokens via Google's token endpoint,
    # encrypt the refresh token in your DB keyed to the user, and redirect to your app.
    return {"received_code": True, "state": state}


@app.get("/drive/files/{file_id}")
def pull_file(file_id: str, x_user_id: str = Header(default="demo-user")):
    # Look up encrypted refresh token for x_user_id, refresh access token,
    # and stream Drive files/{file_id}?alt=media (or export for Docs/Sheets).
    return {"user": x_user_id, "file_id": file_id, "status": "stubbed_pull"}


@app.post("/drive/files")
def post_file(payload: DrivePostRequest, x_user_id: str = Header(default="demo-user")):
    # Refresh user's Google token, then upload to Drive v3 files endpoint.
    return {"user": x_user_id, "name": payload.name, "status": "stubbed_post"}