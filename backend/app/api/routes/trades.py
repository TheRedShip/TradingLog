from fastapi import APIRouter, HTTPException, status
from typing import List
from app.models.trade import Trade, TradeCreate
from app.services.database import db_service

router = APIRouter()

@router.get("/", response_model=List[Trade])
async def get_all_trades(account: str):
    """Get all trades"""
    return db_service.get_all_trades(account)

@router.get("/{trade_id}", response_model=Trade)
async def get_trade(trade_id: str):
    """Get a specific trade by ID"""
    trade = db_service.get_trade_by_id(trade_id)
    if not trade:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Trade with id {trade_id} not found"
        )
    return trade

@router.post("/", response_model=Trade, status_code=status.HTTP_201_CREATED)
async def create_trade(trade: TradeCreate, account: str):
    """Create a new trade"""
    return db_service.create_trade(trade, account)

@router.put("/{trade_id}", response_model=Trade)
async def update_trade(trade_id: str, trade: TradeCreate, account: str):
    """Update an existing trade"""
    updated_trade = db_service.update_trade(trade_id, trade, account)
    if not updated_trade:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Trade with id {trade_id} not found"
        )
    return updated_trade

@router.delete("/{trade_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_trade(trade_id: str, account: str):
    """Delete a trade"""
    success = db_service.delete_trade(trade_id, account)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Trade with id {trade_id} not found"
        )
    return None
