

interface RadioProps extends React.HTMLAttributes<HTMLButtonElement> {
	choices: {label: string,
				value: string,
				className: string}[];
	current: string | string[];
	onChange: (value: any) => void;
	className?: string;
}

const Radio: React.FC<RadioProps> = ( { choices, current, onChange, className, ...props } ) => {
	return (
		<>
			{choices.map((choice, index) => (
				<button
					{...props}
					key={index}
					type="button"
					onClick={() => onChange(choice.value)}
					className={` ${className} p-3 rounded-lg font-bold border transition-all cursor-pointer ${
						(!Array.isArray(current) && current === choice.value) ||
						(Array.isArray(current) && current.includes(choice.value))
						? choice.className
						: 'bg-slate-950 border-slate-700 text-slate-400'
					}`}
				>
					{choice.label}
				</button>
			))}
		</>
	)
}

export default Radio;