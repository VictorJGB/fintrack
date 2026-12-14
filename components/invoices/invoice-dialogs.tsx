"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { getBanks } from "@/actions/banks";
import {
	closeInvoice,
	discardInvoice,
	getInvoiceExpenses,
	getInvoicePayment,
	payInvoice,
	saveInvoice,
} from "@/actions/invoices";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import type { Invoice } from "@/interfaces/invoice";
import {
	formatInvoiceMonth,
	invoiceAmount,
	invoicePaymentSelection,
} from "@/lib/invoices";
import { invalidateFinancialQueries } from "@/lib/react-query";
import { formatToBRL } from "@/utils/formatters";

function useInvoiceMutation<T>(
	mutationFn: (value: T) => Promise<unknown>,
	message: string,
	dismiss: () => void,
) {
	const client = useQueryClient();
	return useMutation({
		mutationFn,
		onSuccess: async () => {
			await Promise.all([
				client.invalidateQueries({ queryKey: ["invoices"] }),
				invalidateFinancialQueries(client, ["expenses"]),
			]);
			toast.success(message);
			dismiss();
		},
		onError: (error) => toast.error(error.message),
	});
}

function currentMonth() {
	const now = new Date();
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function InvoiceEditor({
	invoice,
	dismiss,
}: {
	invoice?: Invoice;
	dismiss: () => void;
}) {
	const [bankId, setBank] = useState(invoice?.bankId ?? "");
	const [month, setMonth] = useState(invoice?.month ?? currentMonth);
	const [selected, setSelected] = useState(
		() => new Set(invoice?.items.map((item) => item.expenseId)),
	);
	const banks = useQuery({
		queryKey: ["banks", ""],
		queryFn: () => getBanks(),
		enabled: !invoice,
	});
	const candidates = useQuery({
		queryKey: ["invoices", "eligible", bankId, invoice?._id],
		queryFn: () => getInvoiceExpenses(bankId, invoice?._id),
		enabled: !!bankId,
	});
	const mutation = useInvoiceMutation(
		() =>
			saveInvoice({ bankId, month, expenseIds: [...selected] }, invoice?._id),
		invoice ? "Fatura atualizada" : "Fatura aberta",
		dismiss,
	);
	const unavailable = [...selected].some(
		(id) => !candidates.data?.some((expense) => expense._id === id),
	);
	const total =
		candidates.data?.reduce(
			(sum, expense) =>
				selected.has(expense._id) ? sum + expense.amount : sum,
			0,
		) ?? 0;

	return (
		<Dialog
			open
			onOpenChange={(open) => {
				if (!open && !mutation.isPending) dismiss();
			}}
		>
			<DialogContent className="max-h-[90dvh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle>
						{invoice ? "Editar despesas da fatura" : "Nova fatura"}
					</DialogTitle>
					<DialogDescription>
						Selecione as despesas que terão uma parcela reservada nesta fatura.
					</DialogDescription>
				</DialogHeader>
				<form
					className="grid gap-4"
					onSubmit={(event) => {
						event.preventDefault();
						mutation.mutate();
					}}
				>
					{!invoice && (
						<>
							<div className="grid gap-2">
								<Label htmlFor="invoice-bank">Banco</Label>
								<Select
									value={bankId}
									onValueChange={(id) => {
										setBank(id);
										setSelected(new Set());
									}}
								>
									<SelectTrigger id="invoice-bank">
										<SelectValue placeholder="Selecione o banco" />
									</SelectTrigger>
									<SelectContent>
										{banks.data?.map((bank) => (
											<SelectItem value={bank._id} key={bank._id}>
												{bank.nickname || bank.legal_name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								{banks.isError && (
									<p role="alert">Não foi possível carregar os bancos.</p>
								)}
								{banks.data?.length === 0 && (
									<p>Cadastre um banco em Meus bancos.</p>
								)}
							</div>
							<div className="grid gap-2">
								<Label htmlFor="invoice-month">Mês da fatura</Label>
								<Input
									id="invoice-month"
									type="month"
									value={month}
									onChange={(event) => setMonth(event.target.value)}
									required
								/>
							</div>
						</>
					)}
					{bankId && (
						<fieldset className="grid gap-2 rounded-md border p-3">
							<legend className="px-1 font-medium">Despesas do banco</legend>
							{candidates.isPending && (
								<p role="status">Carregando despesas...</p>
							)}
							{candidates.isError && (
								<p role="alert">Não foi possível carregar as despesas.</p>
							)}
							{candidates.data?.length === 0 && (
								<p>Nenhuma despesa com parcela disponível neste banco.</p>
							)}
							{candidates.data?.map((expense) => (
								<label
									className="flex items-start gap-2 text-sm"
									key={expense._id}
								>
									<input
										type="checkbox"
										className="mt-1"
										checked={selected.has(expense._id)}
										disabled={mutation.isPending}
										onChange={(event) => {
											const checked = event.target.checked;
											setSelected((current) => {
												const next = new Set(current);
												if (checked) next.add(expense._id);
												else next.delete(expense._id);
												return next;
											});
										}}
									/>
									<span className="flex flex-1 justify-between gap-3">
										<span>{expense.description}</span>
										<span>{formatToBRL(expense.amount)}</span>
									</span>
								</label>
							))}
						</fieldset>
					)}
					<DialogFooter className="items-center">
						<span className="mr-auto font-medium">{formatToBRL(total)}</span>
						<Button
							type="submit"
							disabled={
								!bankId ||
								!month ||
								selected.size > 500 ||
								unavailable ||
								candidates.isError ||
								mutation.isPending
							}
						>
							{mutation.isPending ? "Salvando..." : "Salvar fatura"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}

export function CloseInvoiceDialog({
	invoice,
	dismiss,
	discard = false,
}: {
	invoice: Invoice;
	dismiss: () => void;
	discard?: boolean;
}) {
	const mutation = useInvoiceMutation(
		() => (discard ? discardInvoice(invoice._id) : closeInvoice(invoice._id)),
		discard ? "Fatura descartada" : "Fatura fechada sem pagamento",
		dismiss,
	);
	return (
		<Dialog
			open
			onOpenChange={(open) => {
				if (!open && !mutation.isPending) dismiss();
			}}
		>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>
						{discard ? "Descartar" : "Fechar"} fatura de{" "}
						{formatInvoiceMonth(invoice.month)}?
					</DialogTitle>
					<DialogDescription>
						{discard
							? "As parcelas reservadas voltarão a ficar disponíveis para outras faturas."
							: "A fatura ficará disponível em Faturas pendentes. Nenhuma parcela será marcada como paga agora."}
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button
						variant="outline"
						onClick={dismiss}
						disabled={mutation.isPending}
					>
						Cancelar
					</Button>
					<Button
						variant={discard ? "destructive" : "default"}
						onClick={() => mutation.mutate()}
						disabled={mutation.isPending}
					>
						{discard ? "Descartar fatura" : "Fechar fatura"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

export function PayInvoiceDialog({
	invoice,
	dismiss,
}: {
	invoice: Invoice;
	dismiss: () => void;
}) {
	const [changes, setChanges] = useState<Record<string, number>>({});
	const options = useQuery({
		queryKey: ["invoices", "payment", invoice._id],
		queryFn: () => getInvoicePayment(invoice._id),
	});
	const items = options.data ?? [];
	const payments = invoicePaymentSelection(items, changes);
	const mutation = useInvoiceMutation(
		(value: Record<string, number>) => payInvoice(invoice._id, value),
		"Fatura paga",
		dismiss,
	);

	return (
		<Dialog
			open
			onOpenChange={(open) => {
				if (!open && !mutation.isPending) dismiss();
			}}
		>
			<DialogContent className="max-h-[90dvh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle>
						Pagar fatura de {formatInvoiceMonth(invoice.month)}
					</DialogTitle>
					<DialogDescription>
						Escolha quantas parcelas adicionar ao pagamento de cada despesa.
					</DialogDescription>
				</DialogHeader>
				{options.isPending && <p role="status">Carregando parcelas...</p>}
				{options.isError && (
					<p role="alert">Não foi possível consultar as parcelas.</p>
				)}
				{items.map((item) => (
					<div
						className="grid grid-cols-[1fr_6rem] items-center gap-3"
						key={item.expenseId}
					>
						<Label htmlFor={`payment-${item.expenseId}`}>
							{item.description} · {formatToBRL(item.amount)}
						</Label>
						<Input
							id={`payment-${item.expenseId}`}
							type="number"
							min={1}
							max={item.max}
							step={1}
							disabled={item.max < 1 || mutation.isPending}
							value={
								Number.isNaN(changes[item.expenseId])
									? ""
									: (changes[item.expenseId] ?? 1)
							}
							onChange={(event) => {
								const value = event.target.valueAsNumber;
								setChanges((current) => ({
									...current,
									[item.expenseId]: value,
								}));
							}}
						/>
					</div>
				))}
				{items.length > 0 && !payments && (
					<p role="alert">
						Informe quantidades válidas dentro do limite de cada despesa.
					</p>
				)}
				<DialogFooter className="items-center">
					{payments && (
						<span className="mr-auto font-medium">
							{formatToBRL(invoiceAmount(items, payments))}
						</span>
					)}
					<Button
						onClick={() => {
							if (payments) mutation.mutate(payments);
						}}
						disabled={!payments || options.isError || mutation.isPending}
					>
						{mutation.isPending ? "Pagando..." : "Confirmar pagamento"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
