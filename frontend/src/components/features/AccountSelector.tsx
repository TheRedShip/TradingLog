import { Award, Briefcase, ChevronRightIcon, DollarSign, Paperclip, Train, User } from "lucide-react";
import { useEffect, useState } from "react";
import { accountService } from "../../services/account.service";

interface AccountSelectorProps {
	selected: string;
	onSelect: (a: string) => void;
}

// 5. Account Selector Component
const AccountSelector: React.FC<AccountSelectorProps> = ({ selected, onSelect }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [accounts, setAccounts] = useState<string[]>([]);

    const getIcon = (acc: string) => {
        const iconList = [DollarSign, Paperclip, User, User, User];
		const index = accounts.indexOf(acc) % iconList.length;
		const IconComponent = iconList[index] || Briefcase;
        return <IconComponent className="w-4 h-4" />;
    };

    useEffect(() => {
        (async () => {
            const response = await accountService.getAccounts();
            if (!response.ok)
                return ;

            setAccounts(response.data);
        })();
    }, [])

    return (
        <div className="relative z-50">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-md border border-white/10 hover:border-violet-500/50 rounded-full pl-3 pr-4 py-2 transition-all shadow-lg"
            >
                <div className="p-1.5 rounded-full bg-violet-600/20 text-violet-300">
                    {getIcon(selected)}
                </div>
                <div className="text-left">
                    <p className="text-[10px] text-slate-400 font-bold uppercase leading-none">Account</p>
                    <p className="text-sm font-bold text-white leading-none mt-1">{selected}</p>
                </div>
                <ChevronRightIcon className={`w-4 h-4 text-slate-500 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-fadeIn">
                    {accounts.map((acc) => (
                        <button
                            key={acc}
                            onClick={() => {
                                onSelect(acc);
                                setIsOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 p-3 text-sm font-medium transition-colors ${
                                selected === acc 
                                ? 'bg-violet-600/10 text-violet-300' 
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                            }`}
                        >
                            {getIcon(acc)}
                            {acc}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AccountSelector;