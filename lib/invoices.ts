import type {
	Invoice,
	InvoiceItem,
	InvoicePaymentItem,
} from "@/interfaces/invoice";

export function invoiceAmount(
	items: InvoiceItem[],
	payments: Record<string, number> = {},
) {
	return (
		items.reduce(
			(total, item) =>
				total +
				Math.round(item.amount * 100) *
					(payments[item.expenseId] ?? item.paidInstallments ?? 1),
			0,
		) / 100
	);
}

export function invoicePaymentSelection(
	items: InvoicePaymentItem[],
	changes: Record<string, number>,
) {
	const payments: Record<string, number> = {};
	for (const { expenseId, max } of items) {
		const value = changes[expenseId] ?? 1;
		if (!Number.isSafeInteger(value) || value < 1 || value > max) return null;
		payments[expenseId] = value;
	}
	return items.length ? payments : null;
}

export function formatInvoiceMonth(month: string) {
	const [year, number] = month.split("-");
	return `${number}/${year}`;
}

export const MAX_INVOICE_EXPENSES = 500;

export function toggleAllInvoiceExpenses(
	expenseIds: string[],
	selected: ReadonlySet<string>,
): Set<string> | null {
	if (!expenseIds.length || expenseIds.length > MAX_INVOICE_EXPENSES)
		return null;
	return expenseIds.every((id) => selected.has(id))
		? new Set()
		: new Set(expenseIds);
}

export function payableInvoices(invoices: Invoice[]) {
	return invoices.filter(
		({ status, items }) => status !== "paid" && items.length > 0,
	);
}
