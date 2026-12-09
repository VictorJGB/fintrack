"use client";

import { useDashboard } from "@/hooks/use-dashboard";
import { formatToBRL } from "@/utils/formatters";
import { SectionCard } from "./card";

export default function SalaryCard() {
	const { data, isPending } = useDashboard();

	return (
		<SectionCard
			title={formatToBRL(data?.totals.salary ?? 0)}
			subtitle="Renda fixa mensal"
			description="Verifique quanto recebe mensalmente"
			isSuspense={isPending}
		/>
	);
}
