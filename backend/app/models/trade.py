from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from datetime import datetime

class TradeBase(BaseModel):
	date: str = Field(...)
	time: str = Field(...)
	
	symbol: str = Field(...)
	position: Literal["Long", "Short"] = Field(...)
	
	strategy: Optional[List[str]] = Field([])
	trends: List[str] = Field(...)
	
	result: str = Field(...)
	pnl: float = Field(...)
	rr: float = Field(...)

	session: Literal["Asian", "London", "New York", "Overlap"] = Field(...)
	
	notes: Optional[str] = Field(None)
	screenshotUrl: Optional[str] = Field(None)

class TradeCreate(TradeBase):
	pass

class Trade(TradeBase):
	id: str = Field(...)
	created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
	