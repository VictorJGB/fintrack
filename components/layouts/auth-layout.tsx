"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { toast } from "sonner";
import verifyUser from "@/actions/user/verify-user";
import { queryClient as sharedQueryClient } from "@/lib/react-query";

export default function AuthLayout({ children }: { children: ReactNode }) {
	const { replace } = useRouter();
	const client = useQueryClient();
	const { data, isError } = useQuery({
		queryKey: ["verify-user"],
		queryFn: () => verifyUser(),
		refetchInterval: 60_000,
	});

	useEffect(() => {
		if (data === null) {
			client.clear();
			sharedQueryClient.clear();
			replace("/login");
		}
	}, [client, data, replace]);

	useEffect(() => {
		if (isError)
			toast.error(
				"Não foi possível verificar a sessão. Tente novamente em instantes.",
			);
	}, [isError]);

	if (data === null) return null;
	return <div className="size-full">{children}</div>;
}
