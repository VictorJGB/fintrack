"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteBank } from "@/actions/banks";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import type Bank from "@/interfaces/bank";

export default function DeleteBankDialog({
	bank,
	open,
	onOpenChange,
	onCloseAutoFocus,
}: {
	bank: Bank;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onCloseAutoFocus: (event: Event) => void;
}) {
	const client = useQueryClient();
	const mutation = useMutation({
		mutationFn: () => deleteBank(bank._id),
		onSuccess: ({ message }) => {
			toast.success(message);
			client.invalidateQueries({ queryKey: ["banks"] });
			client.invalidateQueries({ queryKey: ["expenses"] });
			onOpenChange(false);
		},
		onError: (error) => toast.error(error.message),
	});

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent onCloseAutoFocus={onCloseAutoFocus}>
				<DialogHeader>
					<DialogTitle>Excluir {bank.nickname || bank.legal_name}?</DialogTitle>
					<DialogDescription>
						As despesas vinculadas serão mantidas e ficarão sem banco.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => onOpenChange(false)}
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
