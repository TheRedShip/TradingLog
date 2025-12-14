from fastapi import APIRouter, HTTPException, status
from typing import List
from app.models.trade import Trade, TradeCreate
from app.services.database import db_service

router = APIRouter()

@router.get("/", response_model=List[str])
async def get_all_accounts():
    """Get all accounts"""
    return db_service.get_all_accounts()