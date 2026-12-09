"use server";

import type { Dashboard } from "@/interfaces/dashboard";
import { apiFetcher } from "@/utils/api";

export default async function getDashboard(): Promise<Dashboard> {
	const response = await apiFetcher("dashboard");
	if (!response.ok) throw new Error("Erro ao carregar o dashboard");
	return response.json();
}
