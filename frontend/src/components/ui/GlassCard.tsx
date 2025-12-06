import type React from "react";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
	children: React.ReactNode;
}

const GlassCard: React.FC<GlassCardProps> = ({ children, ...props }) => {
	return (
		<div
			{...props} 
			className={`backdrop-blur-xl bg-slate-900/60 border border-white/10 rounded-2xl shadow-2xl ${props.className}`}>
				
				{children}
		</div>
	);
};

export default GlassCard;