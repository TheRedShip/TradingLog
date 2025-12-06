import { useEffect, useState } from "react";
import type { Trade } from "../types/trade.types";
import { tradeService } from "../services/trade.service";

export class TradeClass {
	initial_capital: number = 1000;

	trades: Trade[] = [];

	total_trades: number = 0;

	winning_trades: Trade[] = [];
	loosing_trades: Trade[] = [];

	win_rate: number = 0;

	avg_win_loss: number = 0;
	avg_win: number = 0;
	avg_loss: number = 0;

	profit_percent: number = 0;

	net_pl: number = 0;
	expectation: number = 0;
	
	constructor(trades: Trade[]) {
		this._update(trades);
	}

	_update(trades: Trade[]) {
		this.trades = trades.sort((a, b) => {
			const dateA = new Date(a.date + ' ' + a.time);
			const dateB = new Date(b.date + ' ' + b.time);
			return dateA.getTime() - dateB.getTime();
		});

		this.total_trades = this.trades.length;

		this.winning_trades = this.trades.filter(t => t.result === 'Win' || t.result == 'BE')
		this.loosing_trades = this.trades.filter(t => t.result === "Loss")

		this.win_rate = this.total_trades > 0 ? ((this.winning_trades.length / this.total_trades) * 100) : 0;
		this.avg_win = this.winning_trades.length > 0 ? (this.winning_trades.reduce((acc, trade) => acc + Number(trade.pnl), 0) / this.winning_trades.length) : 0;
		this.avg_loss = this.loosing_trades.length > 0 ? (this.loosing_trades.reduce((acc, trade) => acc + Number(trade.pnl), 0) / this.loosing_trades.length) : 0;
		this.avg_win_loss = this.avg_loss !== 0 ? Math.abs(this.avg_win / this.avg_loss) : 0;

		this.profit_percent = (() => {
			
			const gross_profit = this.winning_trades.reduce((acc, trade) => acc + Number(trade.pnl), 0);
			const gross_loss = this.loosing_trades.reduce((acc, trade) => acc + Number(trade.pnl), 0);
			const net_profit = gross_profit - gross_loss;

			return this.initial_capital > 0 ? ((net_profit / this.initial_capital) * 100) : 0;
		})();

		this.net_pl = this.winning_trades.reduce((acc, trade) => acc + Number(trade.pnl), 0) - this.loosing_trades.reduce((acc, trade) => acc + Number(trade.pnl), 0)

		this.expectation = this.total_trades > 0 ? (this.net_pl / this.total_trades) : 0;
	}

	newTrade(trade: Trade) {
		this.trades.push(trade);
		this._update(this.trades);
	}

}

interface useTradeReturn {
	trade: TradeClass | undefined;
	selectedAccount: string;
	onSelectAccount: (account: string) => void;
}

const useTrade = (): useTradeReturn => {
	const [selectedAccount, setSelectedAccount] = useState<string>('Training');
	const [tradeClass, setTradeClass] = useState<TradeClass | undefined>();

	useEffect(() => {
		console.log("Fetching trades for account:", selectedAccount);
		(async () => {
			const response = await tradeService.getTrades(selectedAccount);
			if (!response.ok)
				return ;

			setTradeClass(new TradeClass(response.data));
		})();
	}, [selectedAccount])

	return {
		trade: tradeClass,
		selectedAccount,
		onSelectAccount: (account: string) => setSelectedAccount(account),
	}
}

export default useTrade;