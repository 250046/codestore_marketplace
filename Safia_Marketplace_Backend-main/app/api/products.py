from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def get_products():
    """
    Products are still managed in Supabase.
    This endpoint is a placeholder for future product sync if needed.
    """
    return {"message": "Products are managed in Supabase"}
