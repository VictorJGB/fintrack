import type { InvoiceItem, InvoicePaymentItem } from "@/interfaces/invoice";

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
