import { Activity, useCallback, useMemo, useState } from "react";
import type { TradeClass } from "../hooks/useTrade";
import GlassCard from "../components/ui/GlassCard";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ActivityIcon, DollarSign, Filter, ShieldAlert, Target } from "lucide-react";
import type { Trade } from "../types/trade.types";
import MiniStatCard from "../components/ui/MiniStatCard";
import type { FilterState } from "../types";
import FilterControls from "../components/features/FilterControl";

interface AnalyticsProps {
	trade: TradeClass;
}

const Analytics: React.FC<AnalyticsProps> = ({ trade }) => {
	// 1. Initial State for Comparison
	const [filterA, setFilterA] = useState<FilterState>({ strategies: [], sessions: [], positions: [], symbols: [], trends: [] });
	const [filterB, setFilterB] = useState<FilterState>({ strategies: [], sessions: [], positions: [], symbols: [], trends: [] });

	// 3. Filter Logic
	const filterTrades = useCallback((allTrades: Trade[], filters: FilterState) => {
		return allTrades.filter(t => {
			if (filters.positions.length > 0 && !filters.positions.includes(t.position)) return false;
			if (filters.sessions.length > 0 && !filters.sessions.includes(t.session)) return false;
			// t.strategy can be string or string[]; ensure we check intersection properly
			if (filters.strategies.length > 0) {
				const tradeStrategy = t.strategy;
				const matchesStrategy = Array.isArray(tradeStrategy)
					? tradeStrategy.some(s => filters.strategies.includes(s))
					: filters.strategies.includes(tradeStrategy);
				if (!matchesStrategy) return false;
			}
			if (filters.trends.length > 0) {
				 // If filter has trends, trade must have at least one matching trend
				 const hasTrend = t.trends?.some(trend => filters.trends.includes(trend));
				 if (!hasTrend) return false;
			}
			return true;
		});
	}, []);

	const tradesA = useMemo(() => filterTrades(trade.trades, filterA), [trade.trades, filterA]);
	const tradesB = useMemo(() => filterTrades(trade.trades, filterB), [trade.trades, filterB]);

	// 4. Calculate Stats Engine
	const calculateStats = useCallback((dataset: Trade[]) => {
		const count = dataset.length;
		if (count === 0) return null;
		
		const wins = dataset.filter(t => t.result === 'Win' || t.result === 'BE');
		const losses = dataset.filter(t => t.result === 'Loss');
		const winRate = (wins.length / count) * 100;
		
		const grossWin = wins.reduce((acc, t) => acc + Number(t.pnl), 0);
		const grossLoss = losses.reduce((acc, t) => acc + Number(t.pnl), 0); // stored as negative usually? Wait, DB stores positive PNL for wins? 
		
		let netPnL = 0;
		dataset.forEach(t => {
			if (t.result === 'Win' || t.result === 'BE') netPnL += Number(t.pnl);
			else if (t.result === 'Loss') netPnL -= Number(t.pnl);
		});

		let absGrossLoss = 0;
		dataset.forEach(t => { if(t.result === 'Loss') absGrossLoss += Number(t.pnl) });
		const pf = absGrossLoss > 0 ? grossWin / absGrossLoss : 99;

		// Drawdown
		let maxDD = 0;
		let peak = 0;
		let running = 0;
		// Sort chronologically for DD
		[...dataset].sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()).forEach(t => {
			const val = t.result === 'Win' || t.result === 'BE' ? Number(t.pnl) : t.result === 'Loss' ? -Number(t.pnl) : 0;
			running += val;
			if (running > peak) peak = running;
			const dd = peak - running;
			if (dd > maxDD) maxDD = dd;
		});

		return {
			count,
			winRate,
			netPnL,
			pf,
			maxDD,
			avgWin: wins.length ? grossWin / wins.length : 0,
			avgLoss: losses.length ? absGrossLoss / losses.length : 0
		};
	}, []);

	const statsA = useMemo(() => calculateStats(tradesA), [tradesA]);
	const statsB = useMemo(() => calculateStats(tradesB), [tradesB]);

	const equityCompareData = useMemo(() => {
		// We need to merge timelines. This is tricky. 
		// Simple approach: Index based (Trade 1, Trade 2...)
		const len = Math.max(tradesA.length, tradesB.length);
		const data = [];
		let balA = 0; 
		let balB = 0;
		
		// Sort both
		const sortedA = [...tradesA].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
		const sortedB = [...tradesB].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

		for (let i = 0; i < len; i++) {
			if (sortedA[i]) {
				const val = (sortedA[i].result === 'Win' || sortedA[i].result === 'BE') ? Number(sortedA[i].pnl) : sortedA[i].result === 'Loss' ? -Number(sortedA[i].pnl) : 0;
				balA += val;
			}
			if (sortedB[i]) {
				const val = (sortedB[i].result === 'Win' || sortedB[i].result === 'BE') ? Number(sortedB[i].pnl) : sortedB[i].result === 'Loss' ? -Number(sortedB[i].pnl) : 0;
				balB += val;
			}
			data.push({
				index: i + 1,
				ScenarioA: balA,
				ScenarioB: balB
			});
		}
		return data;
	}, [tradesA, tradesB]);

	// 6. Deep Dive Data (Hourly/Daily) for Scenario A (Primary)
	const timeAnalysisData = useMemo(() => {
		const hourMap = new Array(24).fill(0).map(() => ({ wins: 0, total: 0 }));
		
		tradesA.forEach(t => {
			const hour = parseInt(t.time.split(':')[0]);
			if (!isNaN(hour)) {
				hourMap[hour].total++;
				if (t.result === 'Win' || t.result === 'BE') hourMap[hour].wins++;
			}
		});

		return hourMap.map((d, i) => ({
			hour: i,
			winRate: d.total > 0 ? (d.wins / d.total) * 100 : 0,
			wins: d.wins,
			losses: d.total - d.wins,
			volume: d.total
		}));
	}, [tradesA]);

	return (
		<div className="space-y-8 animate-fadeIn pb-20">
			<div className="flex justify-between items-center">
				<h1 className="text-3xl font-bold text-white">Scenario Comparator</h1>
				<div className="flex gap-4">
					<div className="flex items-center gap-2">
						<div className="w-3 h-3 rounded-full bg-violet-500"></div>
						<span className="text-sm text-slate-400">Scenario A</span>
					</div>
					<div className="flex items-center gap-2">
						<div className="w-3 h-3 rounded-full bg-blue-500"></div>
						<span className="text-sm text-slate-400">Scenario B</span>
					</div>
				</div>
			</div>

			{/* COMPARATOR CONTROLS */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<FilterControls label="Scenario A Filters" filters={filterA} onChange={setFilterA} />
				<FilterControls label="Scenario B Filters" filters={filterB} onChange={setFilterB} />
			</div>

			{/* COMPARISON METRICS */}
			<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
				<MiniStatCard label="Net P&L (A vs B)" value={
					<div className="flex gap-4">
						<span className={statsA?.netPnL! >= 0 ? "text-violet-400" : "text-rose-400"}>${statsA?.netPnL.toLocaleString() || 0}</span>
						<span className="text-slate-600">vs</span>
						<span className={statsB?.netPnL! >= 0 ? "text-blue-400" : "text-rose-400"}>${statsB?.netPnL.toLocaleString() || 0}</span>
					</div>
				} icon={DollarSign} color="violet" />
				 <MiniStatCard label="Win Rate" value={
					<div className="flex gap-4">
						<span className="text-violet-400">{statsA?.winRate.toFixed(1) || 0}%</span>
						<span className="text-slate-600">vs</span>
						<span className="text-blue-400">{statsB?.winRate.toFixed(1) || 0}%</span>
					</div>
				} icon={Target} color="emerald" />
				<MiniStatCard label="Profit Factor" value={
					<div className="flex gap-4">
						<span className="text-violet-400">{statsA?.pf.toFixed(2) || 0}</span>
						<span className="text-slate-600">vs</span>
						<span className="text-blue-400">{statsB?.pf.toFixed(2) || 0}</span>
					</div>
				} icon={ActivityIcon} color="amber" />
				<MiniStatCard label="Max Drawdown" value={
					<div className="flex gap-4">
						<span className="text-rose-400">-${statsA?.maxDD.toFixed(0) || 0}</span>
						<span className="text-slate-600">vs</span>
						<span className="text-rose-400">-${statsB?.maxDD.toFixed(0) || 0}</span>
					</div>
				} icon={ShieldAlert} color="rose" />
			</div>

			{/* CHARTS ROW 1 */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Equity Curve Comparison */}
				<GlassCard className="lg:col-span-1 p-6 min-h-[400px] flex flex-col">
					<h3 className="text-lg font-semibold text-white mb-6">Comparative Equity Curve (Trade by Trade)</h3>
					<div className="flex-1 w-full min-h-[300px]">
						<ResponsiveContainer width="100%" height="100%">
							<LineChart data={equityCompareData}>
								<CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
								<XAxis dataKey="index" stroke="#64748b" tick={{fontSize: 12}} />
								<YAxis stroke="#64748b" tickFormatter={(val) => `$${val}`} />
								<Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }} />
								<Legend />
								<Line type="monotone" dataKey="ScenarioA" stroke="#8b5cf6" strokeWidth={3} dot={false} />
								<Line type="monotone" dataKey="ScenarioB" stroke="#3b82f6" strokeWidth={3} dot={false} />
							</LineChart>
						</ResponsiveContainer>
					</div>
				</GlassCard>
				<GlassCard className="p-6 h-[400px]">
					<h3 className="text-lg font-semibold text-white mb-4">Win Rate by Hour of Day</h3>
					<div className="w-full h-[300px]">
						<ResponsiveContainer width="100%" height="100%">
							<BarChart data={timeAnalysisData}>
								<CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
								<XAxis dataKey="hour" stroke="#64748b" tickFormatter={(h) => `${h}:00`} />
								<YAxis stroke="#64748b" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
								<Tooltip 
									contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
									formatter={(value: number) => [`${value.toFixed(1)}%`, 'Win Rate']}
								/>
								<Bar dataKey="winRate" radius={[4, 4, 0, 0]}>
									{timeAnalysisData.map((entry, index) => (
										<Cell key={`cell-${index}`} fill={entry.winRate > 50 ? '#10b981' : '#ef4444'} />
									))}
								</Bar>
							</BarChart>
						</ResponsiveContainer>
					</div>
				</GlassCard>

				
			</div>

			{/* DEEP DIVE ROW (Scenario A Focused) */}
			<h2 className="text-2xl font-bold text-white pt-8">Deep Dive: Scenario A</h2>
			
		</div>
	);
};

export default Analytics;