"use server";

import type {
	Invoice,
	InvoiceExpense,
	InvoicePaymentItem,
} from "@/interfaces/invoice";
import { apiFetcher } from "@/utils/api";

async function request<T>(
	path: string,
	method = "GET",
	body?: object,
): Promise<T> {
	const response = await apiFetcher(path, {
		method,
		...(body && {
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
		}),
	});
	const data = await response.json();
	if (!response.ok)
		throw new Error(data.message || "Não foi possível acessar as faturas");
	return data;
}

export async function getInvoices() {
	return request<Invoice[]>("invoices");
}

export async function getInvoiceExpenses(bankId: string, invoiceId?: string) {
	const params = new URLSearchParams({ bankId });
	if (invoiceId) params.set("invoiceId", invoiceId);
	return request<InvoiceExpense[]>(`invoices/eligible?${params}`);
}

export async function saveInvoice(
	input: { bankId: string; month: string; expenseIds: string[] },
	id?: string,
) {
	return id
		? request(`invoices/${encodeURIComponent(id)}`, "PATCH", {
				expenseIds: input.expenseIds,
			})
		: request("invoices", "POST", input);
}

export async function discardInvoice(id: string) {
	return request(`invoices/${encodeURIComponent(id)}`, "DELETE");
}

export async function closeInvoice(id: string) {
	return request(`invoices/${encodeURIComponent(id)}/close`, "POST");
}

export async function getInvoicePayment(id: string) {
	return request<InvoicePaymentItem[]>(
		`invoices/${encodeURIComponent(id)}/payment`,
	);
}

export async function payInvoice(id: string, payments: Record<string, number>) {
	return request(`invoices/${encodeURIComponent(id)}/payment`, "POST", {
		payments,
	});
}
