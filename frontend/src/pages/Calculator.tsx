import { useCallback, useState } from "react";
import type { TradeClass } from "../hooks/useTrade";
import GlassCard from "../components/ui/GlassCard";
import { Settings, TrendingDown, TrendingUp } from "lucide-react";

interface CalculatorProps {
	trade: TradeClass;
}

const Calculator: React.FC<CalculatorProps> = ({ trade }) => {
	const [balance, setBalance] = useState<number>(trade.initial_capital + trade.net_pl);
	const [riskPct, setRiskPct] = useState<number>(1);
	const [entryPrice, setEntryPrice] = useState<number>(0);
	const [stopLoss, setStopLoss] = useState<number>(0);
	const [assetType, setAssetType] = useState('Forex'); // Forex, Indices, Crypto

	const riskAmount = balance * (riskPct / 100);
	const priceDistance = Math.abs(entryPrice - stopLoss);
	
	const getContractSize = useCallback(() => {
		switch (assetType) {
			case 'Forex': return 100000;
			case 'Indices': return 1;
			case 'Crypto': return 1; 
			default: return 1;
		}
	}, [assetType]);

	let positionSize = 0;
	if (priceDistance > 0) {
		const rawUnits = riskAmount / priceDistance;
		positionSize = rawUnits / getContractSize();
	}

	// Formatting for display
	const displayLots = positionSize < 0.01 ? positionSize.toFixed(4) : positionSize.toFixed(2);
	const isLong = entryPrice > stopLoss;
	const isShort = entryPrice < stopLoss;
	
	return (
		<div className="max-w-4xl mx-auto animate-fadeIn space-y-8">
		<div>
			<h1 className="text-3xl font-bold text-white">Position Size Calculator</h1>
			<p className="text-slate-400 mt-1">Calculate your lot size to maintain strict risk management.</p>
		</div>

		<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
			{/* Input Section */}
			<GlassCard className="p-6 space-y-6">
				<h3 className="text-lg font-semibold text-white border-b border-white/10 pb-4 mb-4 flex items-center gap-2">
					<Settings className="w-5 h-5 text-violet-400" /> Parameters
				</h3>

				<div className="space-y-4">
					<div>
						<label className="block text-slate-400 text-xs font-bold uppercase mb-2">Asset Class</label>
						<div className="flex bg-slate-950 p-1 rounded-lg border border-slate-700">
						{['Forex', 'Indices', 'Crypto'].map(type => (
							<button
								key={type}
								onClick={() => setAssetType(type)}
								className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${
									assetType === type 
									? 'bg-violet-600 text-white shadow-lg' 
									: 'text-slate-400 hover:text-white'
								}`}
							>
							{type}
							</button>
						))}
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="block text-slate-400 text-xs font-bold uppercase mb-2">Account Balance ($)</label>
							<input 
								type="number" 
								value={balance}
								onChange={(e) => setBalance(Number(e.target.value))}
								className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-violet-500 font-mono"
							/>
						</div>
						<div>
							<label className="block text-slate-400 text-xs font-bold uppercase mb-2">Risk (%)</label>
							<input 
								type="number" 
								step="0.1"
								value={riskPct}
								onChange={(e) => setRiskPct(Number(e.target.value))}
								className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-violet-500 font-mono"
							/>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="block text-slate-400 text-xs font-bold uppercase mb-2">Entry Price</label>
							<input 
								type="number" 
								step="0.1"
								value={entryPrice}
								onChange={(e) => setEntryPrice(Number(e.target.value))}
								className={`w-full bg-slate-950 border rounded-lg p-3 text-white focus:outline-none focus:border-violet-500 font-mono ${
									entryPrice > 0 && stopLoss > 0 
									? 'border-slate-700'
									: 'border-slate-700'
								}`}
							/>
						</div>
						<div>
							<label className="block text-slate-400 text-xs font-bold uppercase mb-2">Stop Loss</label>
							<input 
								type="number" 
								step="0.1"
								value={stopLoss}
								onChange={(e) => setStopLoss(Number(e.target.value))}
								className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-violet-500 font-mono"
							/>
						</div>
					</div>
				</div>
			</GlassCard>

			{/* Results Section */}
			<div className="space-y-6">
				<GlassCard className="p-6 relative overflow-hidden h-full flex flex-col justify-center items-center text-center">
					{/* Background Glow */}
					<div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${isLong ? 'from-emerald-500 to-teal-500' : isShort ? 'from-rose-500 to-orange-500' : 'from-slate-700 to-slate-600'}`}></div>
					
					<div className="mb-8">
						<p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Position Size</p>
						<h2 className="text-5xl font-extrabold text-white mb-2 tracking-tight">
							{priceDistance > 0 ? displayLots : '0.00'}
							<span className="text-xl text-slate-500 ml-2 font-medium">Lots</span>
						</h2>
						{assetType === 'Forex' && <p className="text-xs text-slate-500">Standard Lots (100k units)</p>}
						{assetType !== 'Forex' && <p className="text-xs text-slate-500">Contracts / Units</p>}
					</div>

					<div className="grid grid-cols-2 gap-4 w-full border-t border-white/10 pt-6">
						<div>
							<p className="text-slate-400 text-xs uppercase font-bold">Amount at Risk</p>
							<p className="text-xl font-mono text-rose-400 font-bold mt-1">${riskAmount.toFixed(2)}</p>
						</div>
						<div>
							<p className="text-slate-400 text-xs uppercase font-bold">Trade Direction</p>
							<div className="flex items-center justify-center gap-2 mt-1">
								{isLong && <span className="flex items-center text-emerald-400 font-bold"><TrendingUp className="w-4 h-4 mr-1"/> Long</span>}
								{isShort && <span className="flex items-center text-rose-400 font-bold"><TrendingDown className="w-4 h-4 mr-1"/> Short</span>}
								{!isLong && !isShort && <span className="text-slate-500">-</span>}
							</div>
						</div>
					</div>
				</GlassCard>
			</div>
		</div>
		</div>
	);
}

export default Calculator;