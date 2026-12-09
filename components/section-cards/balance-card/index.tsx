"use client";

import { useDashboard } from "@/hooks/use-dashboard";
import { formatToBRL } from "@/utils/formatters";
import { SectionCard } from "../card";
import BalanceHoverInfo from "./hover-info";

export default function BalanceCard() {
	const { data, isPending } = useDashboard();
	const totals = data?.totals;
	const balance = totals?.balance ?? 0;

	return (
		<SectionCard
			title={formatToBRL(balance)}
			subtitle="Saldo total"
			iconButton={
				<BalanceHoverInfo
					totalExpense={totals?.personalExpenses ?? 0}
					totalIncome={totals?.income ?? 0}
					totalBalance={balance}
					fixedIncome={totals?.salary ?? 0}
				/>
			}
			description="Verifique o quanto ainda pode gastar"
			variant={balance < 0 ? "destructive" : "default"}
			isSuspense={isPending}
		/>
	);
}
