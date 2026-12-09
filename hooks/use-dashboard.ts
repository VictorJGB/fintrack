"use client";

import { useQuery } from "@tanstack/react-query";
import getDashboard from "@/actions/dashboard/get-dashboard";
import { DASHBOARD_QUERY_KEY } from "@/lib/react-query";

export function useDashboard() {
	return useQuery({
		queryKey: DASHBOARD_QUERY_KEY,
		queryFn: () => getDashboard(),
		staleTime: 30_000,
	});
}
