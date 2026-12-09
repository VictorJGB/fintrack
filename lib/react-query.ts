import type { QueryClient, QueryKey } from "@tanstack/react-query";

export const DASHBOARD_QUERY_KEY = ["dashboard"] as const;

export async function invalidateFinancialQueries(
	client: QueryClient,
	queryKey: QueryKey,
) {
	await Promise.all([
		client.invalidateQueries({ queryKey }),
		client.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY }),
	]);
}
