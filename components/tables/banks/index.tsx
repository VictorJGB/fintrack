"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef, StockFeatures } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";
import { deleteBank, getBanks } from "@/actions/banks";
import BankDialog from "@/components/dialogs/banks/bank-dialog";
import SearchInput from "@/components/search-input";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import useDebounce from "@/hooks/use-debounce";
import type Bank from "@/interfaces/bank";
import { DataTable } from "../data-table";
import TableSkeleton from "../table-skeleton";

function DeleteBankDialog({ bank }: { bank: Bank }) {
	const [open, setOpen] = useState(false);
	const client = useQueryClient();
	const mutation = useMutation({
		mutationFn: () => deleteBank(bank._id),
		onSuccess: ({ message }) => {
			toast.success(message);
			client.invalidateQueries({ queryKey: ["banks"] });
			client.invalidateQueries({ queryKey: ["expenses"] });
			setOpen(false);
		},
		onError: (error) => toast.error(error.message),
	});

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button variant="destructive" size="sm">
					Excluir
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Excluir {bank.nickname || bank.legal_name}?</DialogTitle>
					<DialogDescription>
						As despesas vinculadas serão mantidas e ficarão sem banco.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => setOpen(false)}
						disabled={mutation.isPending}
					>
						Cancelar
					</Button>
					<Button
						variant="destructive"
						onClick={() => mutation.mutate()}
						disabled={mutation.isPending}
					>
						{mutation.isPending ? "Excluindo..." : "Excluir banco"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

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
		cell: ({ row }) => (
			<div className="flex gap-2">
				<BankDialog bank={row.original} />
				<DeleteBankDialog bank={row.original} />
			</div>
		),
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
