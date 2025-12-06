import { BarChart2, Calculator, Calendar, LayoutDashboard, PlusCircle, TrendingUp } from "lucide-react";
import { SideBarView } from "../../types/enum";
import Select from "../ui/Select";

interface SidebarProps {
	currentView: SideBarView;
	setView: (view: SideBarView) => void;
}

const SideBar: React.FC<SidebarProps> = ({ currentView, setView }) => {
	const menuItems = [
		{ id: SideBarView.Dashboard, label: 'Dashboard', icon: LayoutDashboard },
		{ id: SideBarView.Calendar, label: 'Calendar', icon: Calendar },
		{ id: SideBarView.Analytics, label: 'Analytics', icon: BarChart2 },
		{ id: SideBarView.NewTrade, label: 'New Trade', icon: PlusCircle },
		{ id: SideBarView.Calculator, label: 'Calculator', icon: Calculator },
	];

	return (
		<div className="w-20 lg:w-64 h-screen fixed left-0 top-0 bg-slate-950 border-r border-white/5 flex flex-col z-50">
			<div className="h-20 flex items-center justify-center lg:justify-start lg:px-8 border-b border-white/5">
				<TrendingUp className="w-8 h-8 text-violet-500" />
				<span className="hidden lg:block ml-3 font-bold text-xl text-white tracking-tight">Trade<span className="text-violet-500">Log</span></span>
			</div>

			<nav className="flex-1 py-8 flex flex-col gap-2 px-2 lg:px-4">
				{menuItems.map((item) => (
				<button
					key={item.id}
					onClick={() => setView(item.id)}
					className={`flex items-center p-3 rounded-xl transition-all duration-200 group ${
					currentView === item.id 
						? 'bg-violet-600 shadow-lg shadow-violet-900/50 text-white' 
						: 'text-slate-400 hover:bg-white/5 hover:text-white'
					}`}
				>
					<item.icon className={`w-6 h-6 ${currentView === item.id ? 'animate-pulse' : ''}`} />
					<span className="hidden lg:block ml-4 font-medium">{item.label}</span>
					
					{currentView === item.id && (
						<div className="hidden lg:block ml-auto w-1.5 h-1.5 rounded-full bg-white"></div>
					)}
				</button>
				))}
			</nav>

			<div className="p-4 border-t border-white/5">
				<div className="bg-gradient-to-br from-violet-900/50 to-slate-900 p-4 rounded-xl border border-white/10 hidden lg:block">
					<p className="text-xs text-violet-300 font-semibold mb-1">Pro Tip</p>
					<p className="text-xs text-slate-400 leading-relaxed">Consistency is key. Always log your psychological state.</p>
				</div>
			</div>
		</div>
	)
};

export default SideBar;