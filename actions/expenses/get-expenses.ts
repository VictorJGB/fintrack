"use server";

// types
import type { APIResponse } from "@/interfaces/expense";
// utils
import { apiFetcher } from "@/utils/api";

export default async function getExpenses(
	page?: string,
	period?: string,
	itemsPerPage?: string,
	search?: string,
	unreserved = false,
): Promise<APIResponse> {
	const params = new URLSearchParams({
		page: page ?? "1",
		period: period ?? "all",
		items_per_page: itemsPerPage ?? "",
		search: search ?? "",
	});

	if (unreserved) params.set("unreserved", "true");

	const response = await apiFetcher(`expenses?${params}`, {
		method: "GET",
	});

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message);
	}

	return data;
}
