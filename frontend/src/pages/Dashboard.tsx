import { useEffect, useMemo, useState } from "react";
import type { Trade } from "../types/trade.types";
import { Area, AreaChart, CartesianGrid, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import StatCard from "../components/ui/StatCard";
import { BarChart2, DollarSign, Filter, History, Icon, TrendingUp } from "lucide-react";
import GlassCard from "../components/ui/GlassCard";
import { TradeClass } from "../hooks/useTrade";


interface DashboardProps {
	trade: TradeClass;
}

const Dashboard: React.FC<DashboardProps> = ({ trade }) => {

	const [lastPercentage, setLastPercentage] = useState<number>(0.15);

	const win_rate_augment = useMemo(() => {
		const n = Math.floor(trade.total_trades * lastPercentage);

		const before_trades = trade.trades.slice(0, trade.trades.length - n);
		const before_winning_trades = before_trades.filter(t => t.result === 'Win' || t.result === 'BE');

		console.log({before_trades, before_winning_trades});

		const before_win_rate = before_trades.length > 0 ? (before_winning_trades.length / before_trades.length) * 100 : 0;
		return (trade.win_rate - before_win_rate).toFixed(0);
	}, [trade.trades, lastPercentage]);

	const income_augment = useMemo(() => {
		const n = Math.floor(trade.total_trades * lastPercentage);

		const before_trades = trade.trades.slice(0, trade.trades.length - n);

		const before_winning_trades = before_trades.filter(t => t.result === 'Win' || t.result === 'BE');
		const before_loosing_trades = before_trades.filter(t => t.result === "Loss");

		const gross_profit = before_winning_trades.reduce((acc, trade) => acc + Number(trade.pnl), 0);
		const gross_loss = before_loosing_trades.reduce((acc, trade) => acc + Number(trade.pnl), 0);

		const before_net_pl = gross_profit - gross_loss;
		
		return (trade.net_pl - before_net_pl).toFixed(2);
	}, [trade.trades, lastPercentage]);

	const expectation_augment = useMemo(() => {
		const n = Math.floor(trade.total_trades * lastPercentage);

		const before_trades = trade.trades.slice(0, trade.trades.length - n);

		const before_winning_trades = before_trades.filter(t => t.result === 'Win' || t.result === 'BE');
		const before_loosing_trades = before_trades.filter(t => t.result === "Loss");
		
		const gross_profit = before_winning_trades.reduce((acc, trade) => acc + Number(trade.pnl), 0);
		const gross_loss = before_loosing_trades.reduce((acc, trade) => acc + Number(trade.pnl), 0);

		const before_net_pl = gross_profit - gross_loss;
		const before_expectation = before_trades.length > 0 ? (before_net_pl / before_trades.length) : 0;
		return (trade.expectation - before_expectation).toFixed(2);
	}, [trade.trades, lastPercentage]);

	// Equity Curve Data
	const equity_data = useMemo(() => {
		let balance = 0;
		
		const equity = trade.trades.map((t: Trade) => {
			const val = t.result === 'Win' ? Number(t.pnl) : t.result === 'Loss' ? -Number(t.pnl) : 0;
			balance += val;

			return {
				date: t.date + ' ' + t.time,
				balance: Number(balance.toFixed(2))
			}
		});

		equity.unshift({date: 'Start', balance: 0});

		return equity;
	}, [trade.trades]);

	const streaks = useMemo(() => {
		if (trade.trades.length === 0) return {best: 0, worst: 0};
		
		let current = 0;
		let bestStreak = 0;
		let worstStreak = 0;

		for (let i = trade.trades.length - 1; i >= 0; i--) {
			const t = trade.trades[i];

			if (t.result === 'Win' || t.result === 'BE') {
				if (current >= 0) current++;
				else current = 1;
				
				if (current > bestStreak) bestStreak = current;
			} else if (t.result === 'Loss') {
				if (current <= 0) current--;
				else current = -1;
				
				if (current < worstStreak) worstStreak = current;
			}
		}

		return {best: bestStreak, worst: worstStreak};
	}, [trade.trades]);

	return (
		<div className="space-y-6 animate-fadeIn">
			<div className="flex justify-between items-end">
				<div>
					<h1 className="text-3xl font-bold text-white">Dashboard</h1>
					<p className="text-slate-400 mt-1">Overview of your trading performance</p>
				</div>
			</div>

			<div className="flex flex-row gap-6">
				<GlassCard className="p-4 w-fit flex flex-col sm:flex-row items-center justify-between transition-all duration-300 border-violet-500/30">
					<div className="flex items-center gap-2 mb-3 sm:mb-0">
						<Filter className="w-5 h-5 text-violet-400" />
						<label className="text-sm font-semibold text-white whitespace-nowrap">Analysis Scope:</label>
						<span className="text-lg font-bold text-violet-300 font-mono w-16">
							{Math.round(lastPercentage * 100)}%
						</span>
					</div>
					<div className="flex items-center w-full gap-4">
						<input
							type="range"
							min={0.05} // Minimum 5%
							max={1}
							step={0.01}
							value={1 - lastPercentage}
							onChange={(e) => setLastPercentage(1 - Number(e.target.value))}
							className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer range-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
							style={{
								'--tw-ring-color': '#8b5cf6',
								'--tw-ring-opacity': '0.5'
							} as React.CSSProperties} // Injecting custom style for range slider thumb color
						/>
						<span className="text-xs text-slate-400 whitespace-nowrap">
							({Math.floor(trade.total_trades * lastPercentage)} of {trade.total_trades} trades)
						</span>
					</div>
				</GlassCard>
			</div>


			{/* KPI Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
				<StatCard title="Total Incomes" value={trade.net_pl.toFixed(2)} subtext="" icon={BarChart2} trend={income_augment} type="currency" />
				<StatCard title="Win Rate" value={`${trade.win_rate.toFixed(1)}%`} subtext={`${trade.total_trades} trades • ${trade.winning_trades.length} Wins / ${trade.loosing_trades.length} Losses`} icon={TrendingUp} trend={win_rate_augment} />
				<StatCard title="AVG WinLoss" value={`${trade.avg_win_loss.toFixed(2)}x`} subtext="" icon={DollarSign} trend={[trade.avg_win.toFixed(2), (-trade.avg_loss).toFixed(2)]} type="currency" />
				<StatCard title="Expectation" value={trade.expectation.toFixed(2)} subtext="" icon={BarChart2} trend={expectation_augment} type="currency" />
			</div>

			{/* Main Chart Section */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<GlassCard className="lg:col-span-2 p-6 min-h-[400px] flex flex-col">
					<h3 className="text-lg font-semibold text-white mb-6">Equity Curve</h3>
					<div className="flex-1 w-full min-h-[300px]">
						<ResponsiveContainer width="100%" height="100%">
							<AreaChart data={equity_data}>
								<defs>
									<linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
										<stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
										<stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
									</linearGradient>
								</defs>
								<CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
								<XAxis dataKey="date" stroke="#64748b" tick={{fontSize: 12}} tickLine={false} axisLine={true} />
								<YAxis stroke="#64748b" tick={{fontSize: 12}} tickLine={false} axisLine={true} tickFormatter={(val) => `$${val}`} />
								<Tooltip
									contentStyle={{ backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '10px', color: '#fff' }}
								/>
								{(() => {
									const starting_analyze_index = Math.floor(equity_data.length * (1 - lastPercentage));
									const starting_point = equity_data[starting_analyze_index];
									if (!starting_point) return null;

									return (
										<ReferenceLine
											x={starting_point.date}
											stroke="rgba(50, 150, 255, 0.8)" strokeDasharray="3 3"
											label={{
												value: (Math.abs(Number(win_rate_augment) - trade.win_rate)).toFixed(0) + '%', position: 'insideTopRight', fill: 'rgba(50, 150, 255, 0.8)', fontSize: 12, fontWeight: 'bold'
											}}
										/>
									)
								})()}
								
								<Area type="monotone" dataKey="balance" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorBalance)" />
							</AreaChart>
						</ResponsiveContainer>
					</div>
				</GlassCard>

				<GlassCard className="p-6 max-h-[500px] flex flex-col">
					<div className="flex flex-row justify-between gap-2 items-center mb-6">
						<h3 className="text-lg font-semibold text-white self-start">Recent Activity</h3>
						<div className="flex flex-col">
							<h4 className="text-lg font-semibold text-white">Streaks</h4>
							{/* <p className="text-sm">test</p> */}
							<div className="flex flex-row justify-center gap-2 text-sm font-semibold">
								<span className="text-emerald-400">{streaks.best}</span>
								<span className="text-slate-500 font-light">|</span>
								<span className="text-rose-400">{Math.abs(streaks.worst)}</span>
							</div>
						</div>
					</div>
					<div className="space-y-4 overflow-y-auto pr-2">
						{[...trade.trades].reverse().map((trade, idx) => (
							<div key={idx} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-white/5 cursor-pointer">
								<div className="flex items-center gap-3">
									<div className={`w-2 h-10 rounded-full ${trade.result === 'Win' ? 'bg-emerald-500' : trade.result === 'Loss' ? 'bg-rose-500' : 'bg-amber-500'}`}></div>
									<div>
										<p className="font-bold text-white">{trade.symbol}</p>
										<p className="text-xs text-slate-400">{trade.strategy.join(" - ")} • {trade.position}</p>
									</div>
								</div>
								<div className="text-right">
									<p className={`font-mono font-bold ${trade.result === 'Win' ? 'text-emerald-400' : trade.result === 'Loss' ? 'text-rose-400' : 'text-amber-400'}`}>
										{trade.result === 'Win' ? '+' : trade.result === 'Loss' ? '-' : ''}${trade.pnl}
									</p>
									<p className="text-xs text-slate-500">{trade.date} {trade.time}</p>
								</div>
							</div>
						))}
						{trade.trades.length === 0 && (
							<div className="text-center py-10 text-slate-500">
								No trades logged yet. Start your journey!
							</div>
						)}
					</div>
				</GlassCard>
			</div>
		</div>
	);
};

export default Dashboard