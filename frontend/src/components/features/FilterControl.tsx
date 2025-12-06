import { useCallback } from "react";
import GlassCard from "../ui/GlassCard";
import { Filter } from "lucide-react";
import type { FilterState } from "../../types";
import { Sessions, Strategies, Trends } from "../../types/enum";
import Radio from "../ui/Radio";

interface FilterControlsProps {
	label: string;
	filters: FilterState;

	onChange: (newFilters: FilterState) => void;
}

const FilterControls: React.FC<FilterControlsProps> = ({ label, filters, onChange }) => {
	
	const toggleFilter = useCallback((category: keyof FilterState, value: string) => {
		const current = filters[category];
		const updated = current.includes(value) ? current.filter(item => item !== value) : [...current, value];
		
		onChange({ ...filters, [category]: updated });
	}, [filters, onChange]);

	return (
		<GlassCard className="p-4 space-y-4 h-full">
			<h3 className="text-white font-bold flex items-center gap-2">
				<Filter className="w-4 h-4 text-violet-400" /> {label}
			</h3>
			
			<div className="space-y-3">
				<div>
					<p className="text-[10px] uppercase text-slate-500 font-bold mb-2">Positions</p>
					<div className="flex flex-row gap-2">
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
							current={filters.positions}
							onChange={(value) => toggleFilter('positions', value)}
							className="py-2 px-6 text-[12px]"
						/>
					</div>
				</div>

				<div>
					<p className="text-[10px] uppercase text-slate-500 font-bold mb-2">Session</p>
					<div className="flex flex-wrap gap-2">
						{(() => {
							const choices = Sessions.map(t => ({ 
								label: t, 
								value: t,
								className: 'bg-zinc-700 border-zinc-400 text-white'
							}));

							return (
								<Radio choices={choices}
									current={filters.sessions}
									onChange={(value) => toggleFilter('sessions', value)}
									className="py-2 px-6 text-[12px]"
								/>
							)
						})()}
					</div>
				</div>

				 <div>
					<p className="text-[10px] uppercase text-slate-500 font-bold mb-2">Trends</p>
					<div className="flex flex-wrap gap-2">
						{(() => {
							const choices = Trends.map(t => ({ 
								label: t, 
								value: t,
								className: 'bg-zinc-700 border-zinc-400 text-white'
							}));

							return (
								<Radio choices={choices}
									current={filters.trends}
									onChange={(value) => toggleFilter('trends', value)}
									className="py-2 px-6 text-[12px]"
								/>
							)
						})()}
					</div>
				</div>

				 <div>
					<p className="text-[10px] uppercase text-slate-500 font-bold mb-2">Strategy</p>
					<div className="flex flex-wrap gap-2">
						{(() => {
							const choices = Strategies.map(s => ({ 
								label: s, 
								value: s,
								className: 'bg-zinc-700 border-zinc-400 text-white'
							}));

							return (
								<Radio choices={choices}
									current={filters.strategies}
									onChange={(value) => toggleFilter('strategies', value)}
									className="py-2 px-6 text-[12px]"
								/>
							)
						})()}
					</div>
				</div>
			</div>
		</GlassCard>
	);
};

export default FilterControls;