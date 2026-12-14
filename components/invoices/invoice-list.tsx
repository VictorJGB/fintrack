"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { getInvoices } from "@/actions/invoices";
import {
	CloseInvoiceDialog,
	InvoiceEditor,
	PayInvoiceDialog,
} from "@/components/invoices/invoice-dialogs";
import { Button } from "@/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import type { Invoice } from "@/interfaces/invoice";
import { formatInvoiceMonth } from "@/lib/invoices";
import { formatToBRL } from "@/utils/formatters";

type Action =
	| { kind: "create" }
	| { kind: "edit" | "close" | "pay" | "discard"; invoice: Invoice };

export default function InvoiceList({
	pending = false,
}: {
	pending?: boolean;
}) {
	const [action, setAction] = useState<Action>();
	const { data, isPending, isError } = useQuery({
		queryKey: ["invoices"],
		queryFn: () => getInvoices(),
	});
	const invoices = data?.filter(
		(invoice) => invoice.status === (pending ? "closed" : "open"),
	);
	const paid = pending
		? data?.filter((invoice) => invoice.status === "paid")
		: undefined;
	const dismiss = () => setAction(undefined);

	return (
		<div className="container mx-auto grid gap-4 py-8">
			<div className="flex flex-wrap gap-2">
				{!pending && (
					<Button onClick={() => setAction({ kind: "create" })}>
						Nova fatura
					</Button>
				)}
				<Button asChild variant="outline">
					<Link href={pending ? "/invoices" : "/invoices/pending"}>
						{pending ? "Faturas abertas" : "Faturas pendentes"}
					</Link>
				</Button>
			</div>
			{isPending && <p role="status">Carregando faturas...</p>}
			{isError && <p role="alert">Não foi possível carregar as faturas.</p>}
			{invoices?.length === 0 && (
				<p>{pending ? "Nenhuma fatura pendente." : "Nenhuma fatura aberta."}</p>
			)}
			{!!invoices?.length && (
				<InvoiceTable
					invoices={invoices}
					actions={(invoice) => (
						<div className="flex flex-wrap gap-2">
							{!pending && (
								<>
									<Button
										size="sm"
										variant="outline"
										onClick={() => setAction({ kind: "edit", invoice })}
									>
										Editar despesas
									</Button>
									<Button
										size="sm"
										variant="outline"
										disabled={!invoice.items.length}
										onClick={() => setAction({ kind: "close", invoice })}
									>
										Fechar fatura
									</Button>
									<Button
										size="sm"
										variant="ghost"
										onClick={() => setAction({ kind: "discard", invoice })}
									>
										Descartar
									</Button>
								</>
							)}
							<Button
								size="sm"
								disabled={!invoice.items.length}
								onClick={() => setAction({ kind: "pay", invoice })}
							>
								Pagar fatura
							</Button>
						</div>
					)}
				/>
			)}
			{!!paid?.length && (
				<section className="grid gap-3 pt-3">
					<h2 className="text-lg font-semibold">Faturas pagas</h2>
					<InvoiceTable invoices={paid} />
				</section>
			)}
			{action?.kind === "create" && <InvoiceEditor dismiss={dismiss} />}
			{action?.kind === "edit" && (
				<InvoiceEditor invoice={action.invoice} dismiss={dismiss} />
			)}
			{action?.kind === "close" && (
				<CloseInvoiceDialog invoice={action.invoice} dismiss={dismiss} />
			)}
			{action?.kind === "discard" && (
				<CloseInvoiceDialog
					invoice={action.invoice}
					dismiss={dismiss}
					discard
				/>
			)}
			{action?.kind === "pay" && (
				<PayInvoiceDialog invoice={action.invoice} dismiss={dismiss} />
			)}
		</div>
	);
}

function InvoiceTable({
	invoices,
	actions,
}: {
	invoices: Invoice[];
	actions?: (invoice: Invoice) => React.ReactNode;
}) {
	return (
		<div className="rounded-md border">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Banco</TableHead>
						<TableHead>Mês</TableHead>
						<TableHead>Despesas</TableHead>
						<TableHead>Total</TableHead>
						{actions && <TableHead>Ações</TableHead>}
					</TableRow>
				</TableHeader>
				<TableBody>
					{invoices.map((invoice) => (
						<TableRow key={invoice._id}>
							<TableCell>{invoice.bankName}</TableCell>
							<TableCell>{formatInvoiceMonth(invoice.month)}</TableCell>
							<TableCell>
								{invoice.items.length ? (
									<details>
										<summary className="cursor-pointer">
											{invoice.items.length}
										</summary>
										<ul className="grid gap-1 whitespace-normal py-2">
											{invoice.items.map((item) => (
												<li key={item.expenseId}>
													{item.description} · {item.paidInstallments ?? 1}×{" "}
													{formatToBRL(item.amount)}
												</li>
											))}
										</ul>
									</details>
								) : (
									"0"
								)}
							</TableCell>
							<TableCell>{formatToBRL(invoice.total)}</TableCell>
							{actions && <TableCell>{actions(invoice)}</TableCell>}
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}
