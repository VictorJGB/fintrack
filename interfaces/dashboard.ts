export interface DailyAmount {
	date: string;
	amount: number;
}

export interface RecipientTotal {
	recipient: string | null;
	amount: number;
}

export interface Dashboard {
	totals: {
		monthlyExpenses: number;
		fixedExpenses: number;
		plannedExpenses: number;
		expenses: number;
		personalExpenses: number;
		income: number;
		salary: number;
		balance: number;
	};
	dailyExpenses: DailyAmount[];
	dailyIncomes: DailyAmount[];
	recipients: RecipientTotal[];
}
