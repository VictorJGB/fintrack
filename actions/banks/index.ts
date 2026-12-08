"use server";

import type Bank from "@/interfaces/bank";
import type { BankDetails, DirectoryBank } from "@/interfaces/bank";
import { apiFetcher } from "@/utils/api";

export async function getBanks(search = ""): Promise<Bank[]> {
	const response = await apiFetcher(
		`banks?${new URLSearchParams({ search })}`,
		{
			cache: "no-store",
		},
	);
	if (!response.ok) throw new Error("Erro ao buscar bancos");
	return response.json();
}

export async function saveBank(
	details: BankDetails,
	id?: string,
): Promise<{ message: string }> {
	const response = await apiFetcher(
		id ? `banks/${encodeURIComponent(id)}` : "banks",
		{
			method: id ? "PATCH" : "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(details),
		},
	);
	const data = await response.json();
	if (!response.ok) throw new Error(data.message);
	return data;
}

export async function deleteBank(id: string): Promise<{ message: string }> {
	const response = await apiFetcher(`banks/${encodeURIComponent(id)}`, {
		method: "DELETE",
	});
	const data = await response.json();
	if (!response.ok) throw new Error(data.message);
	return data;
}

export async function getBankDirectory(): Promise<DirectoryBank[]> {
	const response = await fetch("https://brasilapi.com.br/api/banks/v1", {
		next: { revalidate: 86400 },
		signal: AbortSignal.timeout(5000),
	});
	if (!response.ok) throw new Error("Consulta à BrasilAPI indisponível");
	const banks: DirectoryBank[] = await response.json();
	return banks.filter((bank) => bank.ispb && bank.fullName);
}
