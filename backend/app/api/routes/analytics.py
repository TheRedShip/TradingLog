from fastapi import APIRouter
from app.services.database import db_service
from collections import defaultdict
from typing import Dict, Any

router = APIRouter()

@router.get("/summary")
async def get_analytics_summary() -> Dict[str, Any]:
    """Get overall trading analytics"""
    trades = db_service.get_all_trades()
    
    if not trades:
        return {
            "total_trades": 0,
            "total_profit": 0,
            "win_rate": 0,
            "avg_win": 0,
            "avg_loss": 0,
            "best_trade": 0,
            "worst_trade": 0
        }
    
    total_trades = len(trades)
    winning_trades = [t for t in trades if t.gain_loss > 0]
    losing_trades = [t for t in trades if t.gain_loss < 0]
    
    total_profit = sum(t.gain_loss for t in trades)
    win_rate = (len(winning_trades) / total_trades * 100) if total_trades > 0 else 0
    avg_win = sum(t.gain_loss for t in winning_trades) / len(winning_trades) if winning_trades else 0
    avg_loss = sum(t.gain_loss for t in losing_trades) / len(losing_trades) if losing_trades else 0
    best_trade = max((t.gain_loss for t in trades), default=0)
    worst_trade = min((t.gain_loss for t in trades), default=0)
    
    return {
        "total_trades": total_trades,
        "total_profit": round(total_profit, 2),
        "win_rate": round(win_rate, 2),
        "avg_win": round(avg_win, 2),
        "avg_loss": round(avg_loss, 2),
        "best_trade": round(best_trade, 2),
        "worst_trade": round(worst_trade, 2),
        "winning_trades": len(winning_trades),
        "losing_trades": len(losing_trades)
    }

@router.get("/by-symbol")
async def get_analytics_by_symbol():
    """Get analytics grouped by trading symbol"""
    trades = db_service.get_all_trades()
    
    symbol_stats = defaultdict(lambda: {"trades": 0, "profit": 0, "wins": 0})
    
    for trade in trades:
        symbol_stats[trade.symbol]["trades"] += 1
        symbol_stats[trade.symbol]["profit"] += trade.gain_loss
        if trade.gain_loss > 0:
            symbol_stats[trade.symbol]["wins"] += 1
    
    result = {}
    for symbol, stats in symbol_stats.items():
        result[symbol] = {
            "total_trades": stats["trades"],
            "total_profit": round(stats["profit"], 2),
            "win_rate": round((stats["wins"] / stats["trades"] * 100), 2) if stats["trades"] > 0 else 0
        }
    
    return result

@router.get("/by-strategy")
async def get_analytics_by_strategy():
    """Get analytics grouped by strategy"""
    trades = db_service.get_all_trades()
    
    strategy_stats = defaultdict(lambda: {"trades": 0, "profit": 0, "wins": 0})
    
    for trade in trades:
        strategy_stats[trade.strategy]["trades"] += 1
        strategy_stats[trade.strategy]["profit"] += trade.gain_loss
        if trade.gain_loss > 0:
            strategy_stats[trade.strategy]["wins"] += 1
    
    result = {}
    for strategy, stats in strategy_stats.items():
        result[strategy] = {
            "total_trades": stats["trades"],
            "total_profit": round(stats["profit"], 2),
            "win_rate": round((stats["wins"] / stats["trades"] * 100), 2) if stats["trades"] > 0 else 0
        }
    
    return result
