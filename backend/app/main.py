from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.auth import router as auth_router
from app.api.users import router as users_router
from app.api.lots import router as lots_router
from app.api.bids import router as bids_router
from app.api.analytics import router as analytics_router
from app.api.ws import router as ws_router

app = FastAPI(title="Auction API", version="1.0")

origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api")
app.include_router(users_router, prefix="/api")
app.include_router(lots_router, prefix="/api")
app.include_router(bids_router, prefix="/api")
app.include_router(analytics_router, prefix="/api")
app.include_router(ws_router)  # websocket без /api обычно удобнее


@app.get("/health")
def health():
    return {"status": "ok"}
