"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { getBankDirectory, saveBank } from "@/actions/banks";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import type Bank from "@/interfaces/bank";

function normalize(value: string) {
	return value
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toLowerCase()
		.trim();
}

type Props = {
	bank?: Bank;
	editOpen?: boolean;
	onEditOpenChange?: (open: boolean) => void;
	onCloseAutoFocus?: (event: Event) => void;
};

export default function BankDialog({
	bank,
	editOpen,
	onEditOpenChange,
	onCloseAutoFocus,
}: Props) {
	const [addOpen, setAddOpen] = useState(false);
	const open = editOpen ?? addOpen;
	const [search, setSearch] = useState("");
	const [selected, setSelected] = useState("");
	const [name, setName] = useState(bank?.legal_name ?? "");
	const [nickname, setNickname] = useState(bank?.nickname ?? "");
	const [cnpj, setCnpj] = useState(bank?.cnpj ?? "");
	const client = useQueryClient();
	const directory = useQuery({
		queryKey: ["bank-directory"],
		queryFn: () => getBankDirectory(),
		enabled: open && !bank && !!search.trim(),
		staleTime: 86400000,
		retry: false,
	});

	const results = search.trim()
		? directory.data
				?.filter((item) =>
					normalize(
						`${item.name} ${item.fullName} ${item.code ?? ""} ${item.code == null ? "" : String(item.code).padStart(3, "0")} ${item.ispb}`,
					).includes(normalize(search)),
				)
				.slice(0, 30)
		: [];
	const institution = directory.data?.find((item) => item.ispb === selected);
	const mutation = useMutation({
		mutationFn: () =>
			saveBank(
				{
					legal_name: name.trim(),
					nickname: nickname.trim() || null,
					cnpj: cnpj.trim() || null,
					code: bank?.code ?? institution?.code ?? null,
					ispb: bank?.ispb ?? institution?.ispb ?? null,
				},
				bank?._id,
			),
		onSuccess: ({ message }) => {
			toast.success(message);
			client.invalidateQueries({ queryKey: ["banks"] });
			client.invalidateQueries({ queryKey: ["expenses"] });
			changeOpen(false);
		},
		onError: (error) => toast.error(error.message),
	});

	function changeOpen(next: boolean) {
		if (next) {
			setName(bank?.legal_name ?? "");
			setNickname(bank?.nickname ?? "");
			setCnpj(bank?.cnpj ?? "");
			setSearch("");
			setSelected("");
		}
		if (onEditOpenChange) onEditOpenChange(next);
		else setAddOpen(next);
	}

	return (
		<Dialog open={open} onOpenChange={changeOpen}>
			{!bank && (
				<DialogTrigger asChild>
					<Button>Adicionar banco</Button>
				</DialogTrigger>
			)}
			<DialogContent
				className="max-h-[90dvh] overflow-y-auto sm:max-w-[500px]"
				onCloseAutoFocus={onCloseAutoFocus}
			>
				<DialogHeader>
					<DialogTitle>{bank ? "Editar banco" : "Adicionar banco"}</DialogTitle>
					<DialogDescription>
						{bank
							? "Atualize os dados do banco."
							: "Busque uma instituição na BrasilAPI ou preencha os dados manualmente."}
					</DialogDescription>
				</DialogHeader>
				<form
					className="grid gap-4"
					onSubmit={(event) => {
						event.preventDefault();
						if (name.trim()) mutation.mutate();
					}}
				>
					{!bank && (
						<div className="grid gap-2">
							<Label htmlFor="bank-directory-search">Buscar instituição</Label>
							<Input
								id="bank-directory-search"
								value={search}
								placeholder="Nome, código ou ISPB"
								onChange={(event) => {
									setSearch(event.target.value);
								}}
							/>
							{search.trim() && directory.isPending && (
								<p role="status">Buscando instituições...</p>
							)}
							{search.trim() && directory.isError && (
								<p role="status">
									Consulta indisponível. Preencha os dados manualmente.
								</p>
							)}
							{search.trim() && directory.isSuccess && !results?.length && (
								<p role="status">Nenhuma instituição encontrada.</p>
							)}
							{!!results?.length && (
								<Select
									value={
										results.some((item) => item.ispb === selected)
											? selected
											: ""
									}
									onValueChange={(ispb) => {
										const item = results.find((entry) => entry.ispb === ispb);
										if (item) {
											setSelected(ispb);
											setName(item.fullName);
										}
									}}
								>
									<SelectTrigger
										aria-label="Resultados da busca"
										className="w-full min-w-0"
									>
										<SelectValue placeholder="Selecione uma instituição" />
									</SelectTrigger>
									<SelectContent>
										{results.map((item) => (
											<SelectItem key={item.ispb} value={item.ispb}>
												{item.code == null
													? ""
													: `${String(item.code).padStart(3, "0")} · `}
												{item.fullName}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							)}
						</div>
					)}
					<div className="grid gap-2">
						<Label htmlFor="bank-name">Nome do banco</Label>
						<Input
							id="bank-name"
							required
							value={name}
							onChange={(event) => {
								setName(event.target.value);
								if (!bank) setSelected("");
							}}
						/>
					</div>
					<div className="grid gap-2">
						<Label htmlFor="bank-nickname">Apelido (opcional)</Label>
						<Input
							id="bank-nickname"
							value={nickname}
							onChange={(event) => setNickname(event.target.value)}
						/>
					</div>
					<div className="grid gap-2">
						<Label htmlFor="bank-cnpj">CNPJ (opcional)</Label>
						<Input
							id="bank-cnpj"
							value={cnpj}
							onChange={(event) => setCnpj(event.target.value)}
						/>
					</div>
					<DialogFooter>
						<Button type="submit" disabled={mutation.isPending || !name.trim()}>
							{mutation.isPending ? "Salvando..." : "Salvar"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
