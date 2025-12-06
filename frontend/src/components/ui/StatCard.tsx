import GlassCard from "./GlassCard";

interface StatCardProps {
	title: string;
	value: string | number;
	subtext: string;
	icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
	trend?: string | string[];
	type?: 'percentage' | 'currency' | 'number';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtext, icon: Icon, trend, type = 'percentage' }) => {
	return (
		<GlassCard className="p-6 flex flex-col justify-between h-32 relative overflow-hidden group">
			<div className="absolute -right-6 -top-6 w-24 h-24 bg-violet-500/10 rounded-full blur-2xl group-hover:bg-violet-500/20 transition-all" />
			<div className="flex justify-between items-start z-10">
				<div>
					<p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{title}</p>
					<h3 className="text-2xl font-bold text-white mt-1">{value}</h3>
				</div>
				<div className="p-2 bg-white/5 rounded-lg border border-white/10">
					<Icon className="w-5 h-5 text-violet-300" />
				</div>
			</div>
			<div className="mt-auto z-10 flex items-center gap-2">
				{trend && Array.isArray(trend) ? trend.map((t, index) => (
					<span key={index} className={`text-xs font-bold px-1.5 py-0.5 rounded ${Number(t) > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
						{Number(t) > 0 ? '+' : ''}{t}{type === 'percentage' ? '%' : type === 'currency' ? '$' : ''}
					</span>
				)) : (
					<span className={`text-xs font-bold px-1.5 py-0.5 rounded ${Number(trend) > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
						{Number(trend) > 0 ? '+' : ''}{trend}{type === 'percentage' ? '%' : type === 'currency' ? '$' : ''}
					</span>
				)}
				<span className="text-xs text-slate-500">{subtext}</span>
			</div>
		</GlassCard>
	)

}

export default StatCard;