from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import trades, analytics, accounts
from app.core.config import settings
from app.api.routes import files

app = FastAPI(
    title="Trading Journal API",
    description="Backend API for trading journal and backtest analysis",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(trades.router, prefix="/api/trades", tags=["trades"])
app.include_router(files.router, prefix="/api/files", tags=["files"])
app.include_router(accounts.router, prefix="/api/accounts", tags=["accounts"])
# app.include_router(analytics.router, prefix="/api/analytics", tags=["analytics"])

@app.get("/")
async def root():
    return {"message": "Trading Journal API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=True
    )
