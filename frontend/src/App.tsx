import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import { useState } from 'react';
import { SideBarView } from './types/enum';
import SideBar from './components/layout/SideBar';
import NewTrade from './pages/NewTrade';
import useTrade from './hooks/useTrade';
import Calculator from './pages/Calculator';
import Calendar from './pages/Calendar';
import AccountSelector from './components/features/AccountSelector';
import Analytics from './pages/Analytics';

const App: React.FC = () => {
	const { trade, selectedAccount, onSelectAccount } = useTrade();
	const [currentView, setCurrentView] = useState<SideBarView>(SideBarView.Dashboard);

	if (!trade)
		return (
			<div className="flex items-center justify-center min-h-screen bg-slate-950 text-white">
				<div className="flex items-center space-x-2">
					<div className="w-4 h-4 rounded-full bg-violet-600 animate-pulse delay-100"></div>
					<div className="w-4 h-4 rounded-full bg-violet-600 animate-pulse delay-200"></div>
					<div className="w-4 h-4 rounded-full bg-violet-600 animate-pulse delay-300"></div>
					<p className="ml-4 text-lg">Loading Trading Journal...</p>
				</div>
			</div>
		);

	const components: Record<number, React.ReactNode> = {
		[SideBarView.Dashboard]: <Dashboard trade={ trade! } />,
		[SideBarView.Calendar]: <Calendar trade={trade!} />,
		[SideBarView.Analytics]: <Analytics trade={trade!} />,
		[SideBarView.NewTrade]: <NewTrade trade={trade!} account={selectedAccount} />,
		[SideBarView.Calculator]: <Calculator trade={ trade! } />,
	}

	return (
		<div className="flex min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-violet-500/30">
			<SideBar currentView={currentView} setView={setCurrentView} />
			
			<main className="flex-1 ml-20 lg:ml-64 p-6 lg:p-10 relative overflow-hidden">
				{/* Background Blobs */}
				<div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
					<div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px]"></div>
					<div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px]"></div>
				</div>

				<div className="absolute top-3 right-3 lg:right-3 z-50">
					<AccountSelector selected={selectedAccount} onSelect={onSelectAccount} />
				</div>

				<div className="relative z-10 max-w-7xl mx-auto">
					{components[currentView]}
				</div>
			</main>
		</div>
	)
};
	

export default App
