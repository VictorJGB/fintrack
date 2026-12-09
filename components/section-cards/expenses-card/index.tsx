"use client";

import { useDashboard } from "@/hooks/use-dashboard";
import { formatToBRL } from "@/utils/formatters";
import { SectionCard } from "../card";
import ExpensesHoverInfo from "./expenses-hover-card";

export default function ExpensesCard() {
	const { data, isPending } = useDashboard();
	const totals = data?.totals;

	return (
		<SectionCard
			isSuspense={isPending}
			title={formatToBRL(totals?.expenses ?? 0)}
			subtitle="Total de despesas"
			description="Verificar minhas despesas"
			path="/expenses/monthly?page=1&items_per_page=10"
			iconButton={
				<ExpensesHoverInfo
					totalExpenses={totals?.monthlyExpenses ?? 0}
					totalFixedExpenses={totals?.fixedExpenses ?? 0}
					totalPlannedExpenses={totals?.plannedExpenses ?? 0}
				/>
			}
			variant="destructive"
		/>
	);
}
