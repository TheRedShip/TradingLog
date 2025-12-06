import GlassCard from "./GlassCard";

interface MiniStatCardProps {
	label: string;
	value: React.ReactNode;
	icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
	color?: 'emerald' | 'rose' | 'amber' | 'violet' | 'blue';
}

const MiniStatCard: React.FC<MiniStatCardProps> = ({ label, value, icon: Icon, color }) => {
    const colors = {
        emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
        rose: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
        amber: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
        violet: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
        blue: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    };
    const activeColor = colors[color as keyof typeof colors] || colors.violet;
    return (
        <GlassCard className={`p-4 flex flex-col justify-center items-start border !bg-opacity-40`}>
            <div className="flex items-center justify-between w-full mb-2">
                <span className="text-slate-400 text-xs font-bold uppercase">{label}</span>
                <div className={`p-1.5 rounded-md ${activeColor}`}>
                    <Icon className="w-3.5 h-3.5" />
                </div>
            </div>
            <span className="text-xl font-bold text-white font-mono">{value}</span>
        </GlassCard>
    );
}

export default MiniStatCard;