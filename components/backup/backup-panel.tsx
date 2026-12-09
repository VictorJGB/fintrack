"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Download, Loader2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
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
import { queryClient as sharedQueryClient } from "@/lib/react-query";

const labels = {
	monthly: "Despesas mensais",
	fixed: "Despesas fixas",
	planned: "Despesas planejadas",
	incomes: "Recebimentos",
	recipients: "Destinatários",
	banks: "Bancos",
};
type Counts = Record<keyof typeof labels, number>;
const maxFileSize = 4 * 1024 * 1024;

async function responseError(response: Response) {
	const data = await response.json().catch(() => null);
	return new Error(
		data?.message ?? "Não foi possível concluir a operação de backup",
	);
}

async function uploadBackup(file: File, preview: boolean) {
	const response = await fetch(
		preview ? "/api/backup?preview=true" : "/api/backup",
		{
			method: "POST",
			headers: {
				"Content-Type": "text/csv",
				...(preview ? {} : { "X-Confirm-Backup-Restore": "replace" }),
			},
			body: file,
		},
	);
	if (!response.ok) throw await responseError(response);
	return (await response.json()) as { counts: Counts };
}

export default function BackupPanel() {
	const client = useQueryClient();
	const input = useRef<HTMLInputElement>(null);
	const [file, setFile] = useState<File>();
	const [counts, setCounts] = useState<Counts>();
	const [pending, setPending] = useState<"download" | "preview" | "restore">();

	async function download() {
		setPending("download");
		try {
			const response = await fetch("/api/backup");
			if (!response.ok) throw await responseError(response);
			const url = URL.createObjectURL(await response.blob());
			const link = document.createElement("a");
			link.href = url;
			link.download =
				response.headers
					.get("Content-Disposition")
					?.match(/filename="([^"]+)"/)?.[1] ?? "fintrack-backup.csv";
			link.click();
			setTimeout(() => URL.revokeObjectURL(url), 1000);
			toast.success("Backup exportado");
		} catch (error) {
			toast.error((error as Error).message);
		} finally {
			setPending(undefined);
		}
	}

	async function preview() {
		if (!file) return;
		if (file.size > maxFileSize) {
			toast.error("O backup excede o limite de 4 MB");
			return;
		}
		setPending("preview");
		try {
			setCounts((await uploadBackup(file, true)).counts);
		} catch (error) {
			toast.error((error as Error).message);
		} finally {
			setPending(undefined);
		}
	}

	async function restore() {
		if (!file || !counts) return;
		setPending("restore");
		try {
			await uploadBackup(file, false);
			setCounts(undefined);
			setFile(undefined);
			if (input.current) input.current.value = "";
			await Promise.all([
				client.invalidateQueries(),
				sharedQueryClient.invalidateQueries(),
			]);
			toast.success("Backup restaurado");
		} catch (error) {
			toast.error((error as Error).message);
		} finally {
			setPending(undefined);
		}
	}

	return (
		<div className="container mx-auto grid gap-4 py-10 md:grid-cols-2">
			<Card>
				<CardHeader>
					<CardTitle>Exportar backup</CardTitle>
					<CardDescription>
						Baixe um CSV com despesas mensais, fixas e planejadas, recebimentos,
						destinatários, bancos e salário.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<Button onClick={download} disabled={!!pending}>
						{pending === "download" ? (
							<Loader2 className="animate-spin" />
						) : (
							<Download />
						)}
						Baixar CSV
					</Button>
				</CardContent>
			</Card>
			<Card>
				<CardHeader>
					<CardTitle>Restaurar backup</CardTitle>
					<CardDescription>
						Selecione um CSV de backup do Fintrack de até 4 MB. A restauração
						substitui os dados financeiros atuais.
					</CardDescription>
				</CardHeader>
				<CardContent className="grid gap-3">
					<Label htmlFor="backup-file">Arquivo de backup</Label>
					<Input
						ref={input}
						id="backup-file"
						type="file"
						accept=".csv,text/csv"
						disabled={!!pending}
						onChange={(event) => setFile(event.target.files?.[0])}
					/>
					<Button
						className="w-fit"
						onClick={preview}
						disabled={!file || !!pending}
					>
						{pending === "preview" ? (
							<Loader2 className="animate-spin" />
						) : (
							<Upload />
						)}
						Revisar backup
					</Button>
				</CardContent>
			</Card>

			<Dialog
				open={!!counts}
				onOpenChange={(open) => {
					if (!open && pending !== "restore") setCounts(undefined);
				}}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Substituir os dados da conta?</DialogTitle>
						<DialogDescription>
							O Fintrack vai substituir suas despesas, recebimentos,
							destinatários, bancos e salário pelos dados deste arquivo. Exporte
							um backup atual antes de continuar.
						</DialogDescription>
					</DialogHeader>
					<dl className="grid gap-2">
						{Object.entries(labels).map(([key, label]) => (
							<div key={key} className="flex justify-between gap-4">
								<dt>{label}</dt>
								<dd>{counts?.[key as keyof Counts]}</dd>
							</div>
						))}
					</dl>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setCounts(undefined)}
							disabled={pending === "restore"}
						>
							Cancelar
						</Button>
						<Button
							variant="destructive"
							onClick={restore}
							disabled={pending === "restore"}
						>
							{pending === "restore"
								? "Restaurando..."
								: "Substituir e restaurar"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
