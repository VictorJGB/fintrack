"use client";

import { useQuery } from "@tanstack/react-query";
import type { ColumnDef, StockFeatures } from "@tanstack/react-table";
import { useState } from "react";
import { getBanks } from "@/actions/banks";
import BankDialog from "@/components/dialogs/banks/bank-dialog";
import SearchInput from "@/components/search-input";
import useDebounce from "@/hooks/use-debounce";
import type Bank from "@/interfaces/bank";
import { DataTable } from "../data-table";
import TableSkeleton from "../table-skeleton";
import BankActionsDropdownMenu from "./actions-dropdown-menu";

const columns: ColumnDef<StockFeatures, Bank>[] = [
	{ accessorKey: "legal_name", header: "Banco" },
	{
		accessorKey: "nickname",
		header: "Apelido",
		cell: ({ row }) => row.original.nickname || "—",
	},
	{
		accessorKey: "code",
		header: "Código",
		cell: ({ row }) => {
			const code = row.original.code;
			return code == null ? "—" : String(code).padStart(3, "0");
		},
	},
	{
		accessorKey: "ispb",
		header: "ISPB",
		cell: ({ row }) => row.original.ispb || "—",
	},
	{
		id: "actions",
		header: "Ações",
		cell: ({ row }) => <BankActionsDropdownMenu bank={row.original} />,
	},
];

export default function BanksTable() {
	const [search, setSearch] = useState("");
	const term = useDebounce(search, 500);
	const { data, isPending, isError } = useQuery({
		queryKey: ["banks", term],
		queryFn: () => getBanks(term),
	});

	return (
		<div className="container mx-auto py-10">
			<div className="mb-4 flex flex-col items-center gap-2 md:flex-row md:justify-between">
				<SearchInput search={search} onSearchChange={setSearch} />
				<BankDialog />
			</div>
			{isPending && <TableSkeleton rowsNumber={6} />}
			{isError && (
				<p className="text-center" role="alert">
					Erro ao carregar bancos.
				</p>
			)}
			{data?.length === 0 && (
				<p className="text-center">Nenhum banco encontrado</p>
			)}
			{!!data?.length && (
				<DataTable
					columns={columns}
					data={data}
					pageCount={1}
					page={1}
					firstPage={1}
					lastPage={1}
				/>
			)}
		</div>
	);
}
