from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from app.core.config import settings
import os
import uuid
from pathlib import Path

router = APIRouter()

@router.post("/")
async def upload_file(file: UploadFile = File(...)):
    """Upload a trade file"""
    
    # Validate file type
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    # Generate unique filename
    file_extension = Path(file.filename).suffix
    filename = f"{uuid.uuid4().hex}{file_extension}"
    file_path = os.path.join(settings.UPLOAD_PATH, filename)
    
    # Save file
    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)
    
    return {
        "filename": filename,
        "path": f"/api/files/{filename}"
    }

@router.get("/{filename}")
async def get_file(filename: str):
    """Retrieve a file"""
    file_path = os.path.join(settings.UPLOAD_PATH, filename)
    
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(file_path)
