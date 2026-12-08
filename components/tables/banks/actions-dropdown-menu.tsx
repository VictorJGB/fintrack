"use client";

import { MoreHorizontal, Pencil, Trash } from "lucide-react";
import { useRef, useState } from "react";
import BankDialog from "@/components/dialogs/banks/bank-dialog";
import DeleteBankDialog from "@/components/dialogs/banks/delete-bank-dialog";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type Bank from "@/interfaces/bank";

export default function BankActionsDropdownMenu({ bank }: { bank: Bank }) {
	const [action, setAction] = useState<"edit" | "delete" | null>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const openingDialog = useRef(false);

	function openDialog(next: "edit" | "delete") {
		openingDialog.current = true;
		setAction(next);
	}

	function changeDialogOpen(open: boolean) {
		if (!open) setAction(null);
	}

	function restoreFocus(event: Event) {
		event.preventDefault();
		trigger.current?.focus();
	}

	return (
		<>
			<DropdownMenu modal={false}>
				<DropdownMenuTrigger asChild>
					<Button ref={trigger} variant="ghost" className="h-8 w-8 p-0">
						<span className="sr-only">Abrir ações do banco</span>
						<MoreHorizontal className="h-4 w-4" />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent
					align="end"
					onCloseAutoFocus={(event) => {
						if (openingDialog.current) {
							event.preventDefault();
							openingDialog.current = false;
						}
					}}
				>
					<DropdownMenuLabel>Ações</DropdownMenuLabel>
					<DropdownMenuSeparator />
					<DropdownMenuItem onSelect={() => openDialog("edit")}>
						Editar banco
						<Pencil className="ml-auto size-4" />
					</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem
						variant="destructive"
						onSelect={() => openDialog("delete")}
					>
						Excluir banco
						<Trash className="ml-auto size-4" />
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
			{action === "edit" && (
				<BankDialog
					bank={bank}
					editOpen
					onEditOpenChange={changeDialogOpen}
					onCloseAutoFocus={restoreFocus}
				/>
			)}
			{action === "delete" && (
				<DeleteBankDialog
					bank={bank}
					open
					onOpenChange={changeDialogOpen}
					onCloseAutoFocus={restoreFocus}
				/>
			)}
		</>
	);
}
