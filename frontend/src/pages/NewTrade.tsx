import { useCallback, useState } from "react";
import type { Trade } from "../types/trade.types";
import GlassCard from "../components/ui/GlassCard";
import { ArrowDown, ChevronDown, Save, Upload } from "lucide-react";
import { tradeService } from "../services/trade.service";
import Radio from "../components/ui/Radio";
import Select from "../components/ui/Select";
import DragDrop from "../components/features/DragDrop";
import { fileService } from "../services/file.service";
import type { TradeClass } from "../hooks/useTrade";
import { Sessions, Strategies, Trends } from "../types/enum";

interface NewTradeProps {
	trade: TradeClass;
	account: string;
}

const NewTrade: React.FC<NewTradeProps> = ({ trade, account }) => {
	const [formData, setFormData] = useState<Partial<Trade>>({
		date: new Date().toISOString().split('T')[0],
		trends: [],
		strategy: []
	});
	const [file, setFile] = useState<File | null>(null);
	const [loading, setLoading] = useState(false);

	const handleSubmit = useCallback(async (e: React.FormEvent) => {
		e.preventDefault();

		setLoading(true);

		let payload: Partial<Trade> = { ...formData }

		try {
			if (file)
			{
				const form = new FormData();
				form.append("file", file, file.name)

				const response = await fileService.create(form);
				if (!response.ok)
					return ; // TODO: Notify error

				payload = { ...payload, screenshotUrl: response.data.path }
			}

			const response = await tradeService.create(payload as Trade, account);
			if (!response.ok)
				return ; // TODO: Notify error
			
			setFormData({});

			trade.newTrade(payload as Trade);
		
		} catch (err) {
			console.error(err);
			return ;
		} finally {
			setLoading(false);
		}

		setFile(null);
	}, [formData, file, setFile, setFormData]);

	const handleChange = useCallback((field: string, value: any, mode: 'single' | 'toggle' = 'single') => {
		setFormData(prev => {
			const p = (prev as Record<string, any>) || {};
			if (mode === 'toggle') {
				const currentArray = (p[field] as string[]) || [];
				const newArray = currentArray.includes(value)
					? currentArray.filter((item: string) => item !== value)
					: [...currentArray, value];
				return { ...p, [field]: newArray };
			}
			
			return { ...p, [field]: value };
		});
	}, []);

	return (
		<div className="max-w-5xl mx-auto animate-fadeIn">
			<div className="mb-8">
				<h1 className="text-3xl font-bold text-white">New Trade Entry</h1>
				<p className="text-slate-400 mt-1">Log detailed metrics to improve your edge.</p>
			</div>

			<form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
				{/* Main Inputs */}
				<GlassCard className="lg:col-span-2 p-8 space-y-6">
					<div className="grid grid-cols-2 gap-6">
						<div>
							<label className="block text-slate-400 text-xs font-bold uppercase mb-2">Symbol</label>
							<input 
								required
								type="text"
								value={formData?.symbol || ''}
								onChange={(e) => handleChange('symbol', e.target.value.toUpperCase())}
								placeholder="e.g. BTCUSD" 
								className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-violet-500 transition-colors"
							/>
						</div>
						<div>
							<label className="block text-slate-400 text-xs font-bold uppercase mb-2">Session</label>
							
							<Select options={Sessions.map(s => ({ label: s, value: s }))}
								current={(formData?.session || '') as string}
								onChange={(value) => handleChange('session', value)}
							/>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-6">
						<div>
							<label className="block text-slate-400 text-xs font-bold uppercase mb-2">Date</label>
							<input 
								type="date" 
								required
								value={formData?.date || ''}
								onChange={(e) => handleChange('date', e.target.value)}
								className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-violet-500"
							/>
						</div>
						<div>
							<label className="block text-slate-400 text-xs font-bold uppercase mb-2">Time</label>
							<input 
								type="time" 
								required
								value={formData?.time || ''}
								onChange={(e) => handleChange('time', e.target.value)}
								className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-violet-500"
							/>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<Radio choices={[
								{
									label: 'Long',
									value: 'Long',
									className: 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
								},
								{
									label: 'Short',
									value: 'Short',
									className: 'bg-rose-500/20 border-rose-500 text-rose-400'
								}
							]}
							current={formData?.position as string}
							onChange={(value) => handleChange('position', value)}
						/>
					</div>

					<label className="block text-slate-400 text-xs font-bold uppercase mb-2">Strategy</label>
					<div className="grid grid-cols-3 gap-4">
						{(() => {
							const colors = ['bg-zinc-700 border-zinc-400 text-white',
								'bg-zinc-700 border-zinc-400 text-white',
								'bg-zinc-700 border-zinc-400 text-white',
								'bg-blue-500/20 border-blue-500 text-blue-400',
								'bg-blue-500/20 border-blue-500 text-blue-400'
							]
							const choices = Strategies.map((strategy, index) => ({
								label: strategy,
								value: strategy,
								className: colors[index]
							}));

							return (
								<Radio choices={choices}
									current={formData?.strategy as string[]}
									onChange={(value) => handleChange('strategy', value, 'toggle')}
								/>
							)
						})()}
					</div>

					<label className="block text-slate-400 text-xs font-bold uppercase mb-2">Following trends</label>
					<div className="grid grid-cols-3 gap-4">
						
						{(() => {
							const choices = Trends.map((trend, index) => ({
								label: trend,
								value: trend,
								className: 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
							}));

							return (
								<Radio choices={choices}
									current={formData?.trends as string[]}
									onChange={(value) => handleChange('trends', value, 'toggle')}
								/>
							);
						})()}
					</div>

					<div>
						<label className="block text-slate-400 text-xs font-bold uppercase mb-2">Trade Notes / Analysis</label>
						<textarea
							rows={4}
							value={formData?.notes || ''}
							onChange={(e) => handleChange('notes', e.target.value)}
							placeholder="Why did you take this trade? How did you feel?"
							className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-violet-500"
						></textarea>
					</div>
				</GlassCard>

				{/* Outcome & Details */}
				<div className="space-y-6">
					<GlassCard className="p-6 space-y-6">
						<h3 className="text-white font-bold border-b border-white/10 pb-2">Outcome</h3>
						
						<div className="grid grid-cols-3 gap-2">
							<Radio choices={[
								{
									label: 'Win',
									value: 'Win',
									className: 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
								},
								{
									label: 'Loss',
									value: 'Loss',
									className: 'bg-rose-500/20 border-rose-500 text-rose-400'
								},
								{
									label: 'BE',
									value: 'BE',
									className: 'bg-violet-600 border-violet-500 text-white'
								}
							]}
							current={formData?.result as string}
							onChange={(value) => {handleChange('result', value)}}
						/>
						</div>
						
						<div className="grid grid-cols-2 gap-6">
							<div>
								<label className="block text-slate-400 text-xs font-bold uppercase mb-2">P&L ($)</label>
								<div className="relative">
									<span className="absolute left-3 top-3 text-slate-500">$</span>
									<input 
										type="number"
										step={10}
										required 
										value={formData?.pnl || ''}
										onChange={(e) => handleChange('pnl', Number(e.target.value))}
										className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 pl-8 text-white focus:outline-none focus:border-violet-500"
									/>
								</div>
							</div>

							<div>
								<label className="block text-slate-400 text-xs font-bold uppercase mb-2">Risk : Reward</label>
								<div className="flex items-center gap-2">
									<span className="text-slate-400 font-mono">1 :</span>
									<input 
										type="number" 
										step="0.1"
										value={formData?.rr || ''}
										onChange={(e) => handleChange('rr', Number(e.target.value))}
										className="w-[calc(100%-3rem)] bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-violet-500"
									/>
								</div>
							</div>
						</div>

						<DragDrop title="Chart Screenshot" file={file} setFile={setFile} />
						
					</GlassCard>

					<button 
						type="submit"
						disabled={loading}
						className="w-full py-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-violet-900/50 transform transition-all active:scale-95 flex items-center justify-center gap-2"
					>
						{loading ? 'Saving...' : <><Save className="w-5 h-5" /> Save Trade</>}
					</button>
				</div>
			</form>
		</div>
	);
};

export default NewTrade;