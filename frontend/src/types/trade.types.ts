
export type Trade = {
	id: string;

	date: string;
	time: string;
	
	symbol: string;
	position: 'Long' | 'Short';
	
	strategy: string[];
	trends: string[];
	
	result: 'Win' | 'Loss' | 'BE';
	pnl: number;
	rr: number; // Risk to Reward ratio
	
	session: 'Asian' | 'London' | 'New York' | 'Overlap';
	
	notes?: string;
	screenshotUrl?: string;
	
	timestamp: any;
}
