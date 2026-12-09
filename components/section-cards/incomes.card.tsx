"use client";

import { useDashboard } from "@/hooks/use-dashboard";
import { formatToBRL } from "@/utils/formatters";
import { SectionCard } from "./card";

export default function IncomesCard() {
	const { data, isPending } = useDashboard();

	return (
		<SectionCard
			title={formatToBRL(data?.totals.income ?? 0)}
			subtitle="Total de recebimentos"
			description="Verificar meus recebimentos"
			path="/incomes?page=1&items_per_page=10&period=current"
			variant="success"
			isSuspense={isPending}
		/>
	);
}
