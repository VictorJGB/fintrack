import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateFinancialQueries } from "@/lib/react-query";
// icons
import { Loader2, Trash } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
// actions
import deleteExpense from "@/actions/expenses/delete-expense";
// components
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
// libs

interface Props {
	expenseID: string;
	handleModalClose?: () => void;
}

export default function DeleteExpenseDialog({
	expenseID,
	handleModalClose,
}: Props) {
	const queryClient = useQueryClient();
	const [isOpen, setIsOpen] = useState<boolean>(false);

	const { mutate, isPending } = useMutation({
		mutationFn: deleteExpense,
		mutationKey: ["expenses", "delete"],
		onSuccess: ({ message }) => {
			toast.success(message);
			invalidateFinancialQueries(queryClient, ["expenses"]);
			setIsOpen(false);
		},
		onError: ({ message }) => {
			toast.error(message);
		},
	});

	function handleDelete() {
		mutate(expenseID);
	}

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger asChild>
				<Button variant={"destructive"} className="w-full">
					Deletar despesa
					<Trash className="size-4 ml-auto" />
				</Button>
			</DialogTrigger>
			<DialogContent
				className="sm:max-w-[500px]"
				onInteractOutside={handleModalClose}
			>
				<DialogHeader>
					<DialogTitle>Deletar despesa</DialogTitle>
					<Separator />
				</DialogHeader>

				<p>
					Esta ação é <strong className="text-destructive">IRREVERSÍVEL</strong>
					, uma vez deletados, os dados não poderão mais ser recuperados. Deseja
					realmente deletar esta despesa?
				</p>

				<DialogFooter className="flex w-full mt-4 justify-end gap-2">
					<DialogClose asChild>
						<Button variant={"ghost"}>Fechar</Button>
					</DialogClose>

					<Button
						variant={"destructive"}
						onClick={handleDelete}
						disabled={isPending}
					>
						{isPending && <Loader2 className="size-4 ml-auto animate-spin" />}
						Deletar
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
