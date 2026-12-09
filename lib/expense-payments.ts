import type Expense from "@/interfaces/expense";

export function setPaidInstallments(expense: Expense, paid: number): Expense {
	return {
		...expense,
		installments_paid: Math.min(expense.installments, Math.max(0, paid)),
	};
}

export function preparePayments(expenses: Expense[]): Expense[] {
	return expenses.map((expense) =>
		setPaidInstallments(expense, expense.installments_paid + 1),
	);
}

export function paymentChanges(expenses: Expense[]) {
	return expenses.map(({ _id, installments_paid }) => ({
		_id,
		installments_paid,
	}));
}
