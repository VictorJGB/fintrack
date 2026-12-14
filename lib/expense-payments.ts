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

export function paymentChanges(expenses: Expense[], original: Expense[] = []) {
	const previous = new Map(
		original.map(({ _id, installments_paid }) => [_id, installments_paid]),
	);
	return expenses.map(({ _id, installments_paid }) => ({
		_id,
		installments_paid,
		...(previous.has(_id)
			? { expected_installments_paid: previous.get(_id) }
			: {}),
	}));
}
