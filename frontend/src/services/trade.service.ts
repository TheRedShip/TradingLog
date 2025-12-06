import type { ApiResponse } from "../types/api.types";
import type { Trade } from "../types/trade.types";
import { Api } from "./api";

class TradeService extends Api {
	constructor(baseUrl='/trades') {
		super(baseUrl)
	}

	create(trade: Trade, account: string) { return this.post<Trade>(`?account=${account}`, {body: trade}) }

	getTrades(account: string) { return this.get<Trade[]>(`?account=${account}`) }
}

export const tradeService = new TradeService();