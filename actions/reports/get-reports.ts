"use server";

import { format } from "date-fns";
import { apiFetcher } from "@/utils/api";

type ReportsType = "expenses" | "incomes" | "summary";

export default async function getReports(
	type: ReportsType,
	initialDate: Date,
	finalDate: Date,
) {
	function getReportConfigs() {
		switch (type) {
			case "expenses":
				return {
					url: "reports/expenses",
					params: new URLSearchParams({
						initial_date: format(initialDate, "yyyy-MM-dd"),
						final_date: format(finalDate, "yyyy-MM-dd"),
					}).toString(),
				};
			case "incomes":
				return {
					url: "reports/incomes",
					params: new URLSearchParams({
						initial_date: format(initialDate, "yyyy-MM-dd"),
						final_date: format(finalDate, "yyyy-MM-dd"),
					}).toString(),
				};
			case "summary":
				return {
					url: "reports/summary",
					params: new URLSearchParams({
						final_date: format(finalDate, "yyyy-MM-dd"),
					}).toString(),
				};
			default:
				throw new Error("Tipo de relatório inválido");
		}
	}

	const { url, params } = getReportConfigs();

	const response = await apiFetcher(`${url}?${params}`, {
		method: "GET",
	});

	if (!response.ok) {
		throw new Error("Ocorreu um erro ao baixar o relatório.");
	}

	const contentDisposition = response.headers.get("content-disposition");
	let filename = "relatorio.pdf"; // fallback filename
	if (contentDisposition) {
		const filenameMatch = contentDisposition.match(
			/(?:^|;\s*)filename=(?:"([^"]+)"|([^;]+))/i,
		);
		if (filenameMatch) filename = filenameMatch[1] ?? filenameMatch[2].trim();
	}

	const blob = await response.blob();

	return { blob, filename };
}
