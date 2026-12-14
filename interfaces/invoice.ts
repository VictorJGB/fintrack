export interface InvoiceExpense {
	_id: string;
	description: string;
	amount: number;
}

export interface InvoiceItem {
	expenseId: string;
	description: string;
	amount: number;
	paidInstallments?: number;
}

export interface Invoice {
	_id: string;
	bankId: string;
	bankName: string;
	month: string;
	status: "open" | "closed" | "paid";
	total: number;
	items: InvoiceItem[];
}

export interface InvoicePaymentItem extends InvoiceItem {
	max: number;
}
