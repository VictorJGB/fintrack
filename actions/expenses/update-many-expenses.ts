"use server";

// types
import type Expense from "@/interfaces/expense";
// utils
import { apiFetcher } from "@/utils/api";

interface ResProps {
	message: string;
}

export default async function updateManyExpenses(
	formData: (Pick<Expense, "_id" | "installments_paid"> & {
		expected_installments_paid?: number;
	})[],
): Promise<ResProps> {
	const response = await apiFetcher("expenses", {
		method: "PATCH",
		body: JSON.stringify(formData),
	});

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message);
	}

	return data;
}
