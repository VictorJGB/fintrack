"use client";

// types
import type Expense from "@/interfaces/expense";

// components

// react table
import type { ColumnDef, StockFeatures } from "@tanstack/react-table";

// icons
import { ArrowUpDown } from "lucide-react";

// components
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ActionsDropdownMenu from "./actions-dropdown-menu";

export const columns: ColumnDef<StockFeatures, Expense>[] = [
	{
		accessorKey: "date",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				>
					Data
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
		cell: ({ row }) => {
			const date = new Date(row.original.date);
			const formatedDate = date.toLocaleDateString("pt-BR");

			return formatedDate;
		},
	},
	{
		accessorKey: "company",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				>
					Empresa
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
	},
	{
		accessorKey: "description",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				>
					Descrição
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
	},
	{
		accessorKey: "installments",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				>
					Parcelas
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
	},
	{
		accessorKey: "recipient",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				>
					Destinatário
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
	},
	{
		accessorKey: "amount_per_installment",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				>
					Valor p/ parcela
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
		cell: ({ row }) => {
			const amount = parseFloat(row.getValue("amount_per_installment"));
			const formatted = new Intl.NumberFormat("pt-BR", {
				style: "currency",
				currency: "BRL",
			}).format(amount);

			return (
				<Badge
					variant={"outline"}
					className="rounded-2xl bg-destructive/10  text-destructive border-destructive text-sm"
				>
					{formatted}
				</Badge>
			);
		},
	},
	{
		accessorKey: "total_amount",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				>
					Valor total
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
		cell: ({ row }) => {
			const amount = parseFloat(row.getValue("total_amount"));
			const formatted = new Intl.NumberFormat("pt-BR", {
				style: "currency",
				currency: "BRL",
			}).format(amount);

			return (
				<Badge
					variant={"outline"}
					className="rounded-2xl bg-destructive/10  text-destructive border-destructive text-sm"
				>
					{formatted}
				</Badge>
			);
		},
	},
	{
		id: "actions",
		header: "Ações",
		cell: ({ row }) => {
			const expense = row.original;

			return <ActionsDropdownMenu data={expense} />;
		},
	},
];
