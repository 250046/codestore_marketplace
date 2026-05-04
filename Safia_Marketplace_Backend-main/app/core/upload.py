import os
import uuid
from datetime import datetime
from typing import Optional
from fastapi import UploadFile, HTTPException
from pathlib import Path

# Allowed image extensions
ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp", "gif"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

# Base upload directory
UPLOAD_BASE_DIR = Path("static/uploads")


def validate_file_extension(filename: str) -> bool:
    """Check if file extension is allowed"""
    if not filename:
        return False
    extension = filename.rsplit(".", 1)[-1].lower()
    return extension in ALLOWED_EXTENSIONS


def validate_file_size(file_size: int) -> bool:
    """Check if file size is within limits"""
    return file_size <= MAX_FILE_SIZE


def generate_unique_filename(original_filename: str) -> str:
    """
    Generate a unique filename using timestamp and UUID
    Format: {timestamp}_{uuid}_{original_filename}
    """
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    unique_id = uuid.uuid4().hex[:8]
    # Sanitize original filename
    safe_filename = "".join(c for c in original_filename if c.isalnum() or c in "._-")
    return f"{timestamp}_{unique_id}_{safe_filename}"


async def save_upload_file(file: UploadFile, folder: str) -> str:
    """
    Save an uploaded file to the specified folder

    Args:
        file: The uploaded file
        folder: Subfolder name (products, categories, banners, suppliers, services)

    Returns:
        str: Relative URL path to the uploaded file (e.g., /static/uploads/products/filename.jpg)

    Raises:
        HTTPException: If file validation fails
    """
    # Validate file extension
    if not validate_file_extension(file.filename):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type. Allowed types: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    # Read file content to check size
    content = await file.read()
    file_size = len(content)

    # Validate file size
    if not validate_file_size(file_size):
        raise HTTPException(
            status_code=400,
            detail=f"File size exceeds maximum allowed size of {MAX_FILE_SIZE / (1024*1024)}MB"
        )

    # Generate unique filename
    unique_filename = generate_unique_filename(file.filename)

    # Create folder path
    folder_path = UPLOAD_BASE_DIR / folder
    folder_path.mkdir(parents=True, exist_ok=True)

    # Full file path
    file_path = folder_path / unique_filename

    # Save file
    try:
        with open(file_path, "wb") as f:
            f.write(content)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to save file: {str(e)}"
        )

    # Return relative URL path
    return f"/static/uploads/{folder}/{unique_filename}"


async def save_multiple_files(files: list[UploadFile], folder: str) -> list[str]:
    """
    Save multiple uploaded files

    Args:
        files: List of uploaded files
        folder: Subfolder name

    Returns:
        list[str]: List of relative URL paths
    """
    urls = []
    for file in files:
        url = await save_upload_file(file, folder)
        urls.append(url)
    return urls


def delete_file(file_url: str) -> bool:
    """
    Delete a file from the filesystem

    Args:
        file_url: Relative URL path (e.g., /static/uploads/products/filename.jpg)

    Returns:
        bool: True if deleted successfully, False otherwise
    """
    try:
        # Convert URL to file path
        if file_url.startswith("/static/uploads/"):
            relative_path = file_url.replace("/static/uploads/", "")
            file_path = UPLOAD_BASE_DIR / relative_path

            if file_path.exists():
                file_path.unlink()
                return True
    except Exception:
        pass
    return False


def get_file_path(file_url: str) -> Optional[Path]:
    """
    Convert a relative URL to an absolute file path

    Args:
        file_url: Relative URL path

    Returns:
        Path or None if invalid
    """
    if file_url.startswith("/static/uploads/"):
        relative_path = file_url.replace("/static/uploads/", "")
        return UPLOAD_BASE_DIR / relative_path
    return None
