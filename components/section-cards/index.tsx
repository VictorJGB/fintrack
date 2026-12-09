"use client";

import { Button } from "@/components/ui/button";
import { useDashboard } from "@/hooks/use-dashboard";
import BalanceCard from "./balance-card";
import ExpensesCard from "./expenses-card";
import IncomesCard from "./incomes.card";
import SalaryCard from "./salary-card";

export default function SectionCards() {
	const { isError, isFetching, refetch } = useDashboard();
	return (
		<>
			{isError && (
				<div className="flex flex-wrap items-center gap-2" role="alert">
					<span>Não foi possível atualizar o dashboard.</span>
					<Button
						variant="outline"
						size="sm"
						onClick={() => refetch()}
						disabled={isFetching}
					>
						Tentar novamente
					</Button>
				</div>
			)}
			<div className="@xl/main:grid-cols-2 @5xl/main:grid-cols-4 grid grid-cols-1 gap-4 w-full">
				<ExpensesCard />
				<IncomesCard />
				<SalaryCard />
				<BalanceCard />
			</div>
		</>
	);
}
