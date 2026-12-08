"use client";

import { useQuery } from "@tanstack/react-query";
import type { ComponentProps } from "react";
import { getBanks } from "@/actions/banks";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

type Props = Omit<
	ComponentProps<typeof SelectTrigger>,
	"value" | "onChange"
> & {
	value?: string | null;
	onChange: (value: string | null) => void;
};

export default function BankSelect({ value, onChange, ...props }: Props) {
	const { data, isPending, isError } = useQuery({
		queryKey: ["banks", ""],
		queryFn: () => getBanks(),
	});

	return (
		<Select
			value={value ?? "none"}
			onValueChange={(id) => onChange(id === "none" ? null : id)}
		>
			<SelectTrigger {...props} className="w-full min-w-0">
				<SelectValue />
			</SelectTrigger>
			<SelectContent>
				<SelectItem value="none">Sem banco</SelectItem>
				{(isPending || isError || data?.length === 0) && (
					<SelectItem value="status" disabled>
						{isPending
							? "Carregando bancos..."
							: isError
								? "Erro ao carregar bancos"
								: "Nenhum banco cadastrado"}
					</SelectItem>
				)}
				{value && !data?.some((bank) => bank._id === value) && (
					<SelectItem value={value} disabled>
						{isPending ? "Carregando..." : "Banco indisponível"}
					</SelectItem>
				)}
				{data?.map((bank) => (
					<SelectItem key={bank._id} value={bank._id}>
						{bank.nickname || bank.legal_name}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
