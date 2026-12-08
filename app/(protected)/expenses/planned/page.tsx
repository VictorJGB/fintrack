import { requireSession } from "@/lib/session";
import { Suspense } from "react";

// components
import PlannedExpensesTable from "@/components/tables/planned-expenses";
import TableSkeleton from "@/components/tables/table-skeleton";

export default async function FixedExpensesPage() {
	await requireSession();

  return (
    <div className="px-4 sm:px-10 py-6 size-full flex flex-col items-start justify-start">
      <h1 className="container text-2xl font-bold text-center md:text-start">Gerenciamento de despesas planejadas</h1>

			<Suspense fallback={<TableSkeleton rowsNumber={10} />}>
				<PlannedExpensesTable />
			</Suspense>
		</div>
	);
}
