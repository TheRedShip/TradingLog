import { ChevronDown } from "lucide-react";

interface SelectProps {
	options: {label: string, value: string}[]
	current: string;
	onChange: (value: string) => void;
}

const Select: React.FC<SelectProps> = ({ options, current, onChange }) => {
	return (
		<div className="relative">
			<select 
				value={current}
				onChange={(e) => onChange(e.target.value)}
				className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 pr-10 text-white appearance-none cursor-pointer hover:border-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
			>
				{options.map((option, index) => (
					<option key={index} value={option.value}>{option.label}</option>
				))}
				{/*  */}
			</select>
			<div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
				<ChevronDown />
			</div>
		</div>
	)
}

export default Select;