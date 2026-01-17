from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.schemas.users import UserOut

router = APIRouter(tags=["users"])

@router.get("/users/me", response_model=UserOut)
async def me(user=Depends(get_current_user)):
    return user
