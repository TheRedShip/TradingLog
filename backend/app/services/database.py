import json
import os
from typing import List, Optional
from app.models.trade import Trade, TradeCreate
from app.core.config import settings
import uuid
from datetime import datetime

class DatabaseService:
	def __init__(self):
		self.db_path = settings.DATABASE_PATH
		self._ensure_db_exists()
	
	def _ensure_db_exists(self):
		"""Create database file if it doesn't exist"""
		if not os.path.exists(self.db_path):
			os.makedirs(os.path.dirname(self.db_path), exist_ok=True)
			self._write_db({})
	
	def _read_db(self) -> dict:
		"""Read database from JSON file"""
		with open(self.db_path, 'r', encoding='utf-8') as f:
			return json.load(f)
	
	def _write_db(self, data: dict):
		"""Write database to JSON file"""
		with open(self.db_path, 'w', encoding='utf-8') as f:
			json.dump(data, f, indent=2, ensure_ascii=False)
	
	def get_all_accounts(self) -> List[str]:
		"""Get all accounts"""
		db = self._read_db()
		return list(db.keys())

	def create_trade(self, trade_data: TradeCreate, account: str) -> Trade:
		"""Create a new trade"""
		db = self._read_db()
		
		trade_id = f"trade_{uuid.uuid4().hex[:12]}"
		trade = Trade(
			id=trade_id,
			**trade_data.model_dump(),
			created_at=datetime.utcnow().isoformat()
		)
		
		db[account].append(trade.model_dump())
		self._write_db(db)
		
		return trade
	
	def get_all_trades(self, account: str) -> List[Trade]:
		"""Get all trades"""
		db = self._read_db()
		return [Trade(**trade) for trade in db[account]]
    
	
	def get_trade_by_id(self, trade_id: str, account: str) -> Optional[Trade]:
		"""Get a specific trade by ID"""
		db = self._read_db()
		for trade in db[account]:
			if trade["id"] == trade_id:
				return Trade(**trade)
		return None
	
	def update_trade(self, trade_id: str, trade_data: TradeCreate, account: str) -> Optional[Trade]:
		"""Update an existing trade"""
		db = self._read_db()
		
		for i, trade in enumerate(db[account]):
			if trade["id"] == trade_id:
				updated_trade = Trade(
					id=trade_id,
					**trade_data.model_dump(),
					screenshot_path=trade.get("screenshot_path"),
					created_at=trade.get("created_at", datetime.utcnow().isoformat())
				)
				db[account][i] = updated_trade.model_dump()
				self._write_db(db)
				return updated_trade
		
		return None
	
	def delete_trade(self, trade_id: str, account: str) -> bool:
		"""Delete a trade"""
		db = self._read_db()
		
		for i, trade in enumerate(db[account]):
			if trade["id"] == trade_id:
				db[account].pop(i)
				self._write_db(db)
				return True
		
		return False

# Singleton instance
db_service = DatabaseService()
