import { useCallback, useMemo, useState } from "react";
import type { TradeClass } from "../hooks/useTrade";
import GlassCard from "../components/ui/GlassCard";
import { CalendarIcon, ChevronLeft, ChevronRightIcon } from "lucide-react";

interface CalendarProps {
	trade: TradeClass;
}

const Calendar: React.FC<CalendarProps> = ({ trade }) => {
	const [currentDate, setCurrentDate] = useState(new Date());

	const dailyStats = useMemo(() => {
		const sortedTrades = [...trade.trades].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
		
		let runningBalance = trade.initial_capital;
		
		const stats: Record<string, { pnl: number, count: number, startBalance: number }> = {};
		
		sortedTrades.forEach(trade => {
			const dateKey = trade.date; // YYYY-MM-DD
			const tradePnL = ['Win', 'BE'].includes(trade.result) ? Number(trade.pnl) : trade.result === 'Loss' ? -Number(trade.pnl) : 0;
			
			if (!stats[dateKey])
				stats[dateKey] = { pnl: 0, count: 0, startBalance: runningBalance };
			
			stats[dateKey].pnl += tradePnL;
			stats[dateKey].count += 1;
			runningBalance += tradePnL;
		});

		// round pnl values
		Object.keys(stats).forEach(date => {
			stats[date].pnl = Math.round(stats[date].pnl * 100) / 100;
		});

		return stats;
	}, [trade.trades, trade.initial_capital]);

	const year = currentDate.getFullYear();
	const month = currentDate.getMonth();
	const today = new Date().toISOString().split('T')[0];
	
	const daysInMonth = new Date(year, month + 1, 0).getDate();
	const firstDayOfMonth = new Date(year, month, 0).getDay();
	const paddingDays = firstDayOfMonth;

	const prevMonth = useCallback(() => setCurrentDate(new Date(year, month - 1, 1)), [year, month]);
	const nextMonth = useCallback(() => setCurrentDate(new Date(year, month + 1, 1)), [year, month]);
	const resetToToday = useCallback(() => setCurrentDate(new Date()), []);
	
	const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
	const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

	return (
		<div className="space-y-6 animate-fadeIn">
			<div className="flex items-center justify-between">
				<h1 className="text-3xl font-bold text-white">Performance Calendar</h1>

				<div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
					{/* New: Go to Today button */}
					<button 
						onClick={resetToToday} 
						className="px-4 py-2 text-sm font-semibold bg-violet-600 hover:bg-violet-700 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-violet-900/40"
					>
						<CalendarIcon className="w-4 h-4" /> Go to Today
					</button>

					{/* Date Navigation controls */}
					<div className="flex items-center gap-0 bg-slate-900/50 rounded-xl border border-white/10">
						<button onClick={prevMonth} className="p-3 hover:bg-white/10 rounded-l-xl transition-colors"><ChevronLeft className="w-5 h-5 text-slate-400" /></button>
							<h2 className="text-sm font-bold text-white w-32 text-center py-2">{monthNames[month]} {year}</h2>
						<button onClick={nextMonth} className="p-3 hover:bg-white/10 rounded-r-xl transition-colors"><ChevronRightIcon className="w-5 h-5 text-slate-400" /></button>
					</div>
				</div>
			</div>

			<GlassCard className="p-4">
				<div className="grid grid-cols-7 mb-4 border-b border-white/10 pb-4">
					{daysOfWeek.map(day => (
						<div key={day} className="text-center text-slate-500 font-bold uppercase text-xs tracking-wider">
							{day}
						</div>
					))}
				</div>
				
				<div className="grid grid-cols-7 gap-4">
					{/* Padding Days */}
					{Array.from({ length: paddingDays }).map((_, i) => (
						<div key={`pad-${i}`} className="h-32 bg-slate-900/30 rounded-lg opacity-50"></div>
					))}

					{/* Actual Days */}
					{Array.from({ length: daysInMonth }).map((_, i) => {
						const dayNum = i + 1;
						const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
						const dayData = dailyStats[dateStr];
						const pnl = dayData?.pnl || 0;
						const count = dayData?.count || 0;
						const percent = dayData ? ((pnl / dayData.startBalance) * 100).toFixed(2) : '0.00';
						const hasData = !!dayData;
						
						const isProfitable = pnl > 0;
						const isLoss = pnl < 0;

						return (
							<div key={dayNum} className={`h-32 rounded-xl border p-2 flex flex-col justify-between transition-all hover:scale-[1.02] ${
								hasData 
								? isProfitable 
									? 'bg-emerald-900/20 border-emerald-500/30 hover:bg-emerald-900/30' 
									: isLoss 
										? 'bg-rose-900/20 border-rose-500/30 hover:bg-rose-900/30'
										: 'bg-slate-800/40 border-slate-700 hover:bg-slate-800/60'
								: 'bg-transparent border-slate-800/50 hover:bg-slate-800/20'
							} ${dateStr == today ? 'ring-2 ring-violet-500/50 shadow-lg shadow-violet-500/10' : '' }`}>
								<div className="flex justify-between items-start">
									<span className={`text-sm font-bold ${hasData ? 'text-white' : 'text-slate-600'}`}>{dayNum}</span>
									{hasData && (
										<span className="text-[10px] text-slate-400 bg-slate-950 px-1.5 py-0.5 rounded-full">
											{count} trade{count > 1 ? 's' : ''}
										</span>
									)}
								</div>
								
								{hasData ? (
									<div className="text-right">
										<div className={`font-mono text-lg font-bold ${isProfitable ? 'text-emerald-400' : isLoss ? 'text-rose-400' : 'text-slate-400'}`}>
											{pnl > 0 ? '+' : ''}{pnl}
										</div>
										<div className={`text-xs font-bold ${isProfitable ? 'text-emerald-500/70' : isLoss ? 'text-rose-500/70' : 'text-slate-500'}`}>
											{pnl > 0 ? '+' : ''}{percent}%
										</div>
									</div>
								) : (
									<div className="flex-1 flex items-center justify-center text-slate-800">
										<span className="text-2xl font-bold select-none opacity-20">-</span>
									</div>
								)}
							</div>
						);
					})}
				</div>
			</GlassCard>
		</div>
	);
}

export default Calendar;