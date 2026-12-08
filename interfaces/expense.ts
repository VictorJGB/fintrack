import type Bank from "./bank";

export default interface Expense {
	_id: string;
	date: Date;
	company: string;
	description: string;
	recipient?: string;
	bank?: Bank | null;
	installments: number;
	installments_paid: number;
	amount_per_installment: number;
	total_amount: number;
}

export interface APIResponse {
	page: number;
	pageCount: number;
	firstPage: number;
	lastPage: number;
	itemsPerPage: number;
	data: Expense[];
}

export type MonthFilter = "current" | "quarter" | "last-year";

export type ExpenseInput = Omit<Expense, "_id" | "bank"> & { bank?: string | null };
