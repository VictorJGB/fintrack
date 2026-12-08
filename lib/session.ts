import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type User from "@/interfaces/user";
import { apiFetcher } from "@/utils/api";

export const readSession = cache(
	async (): Promise<Omit<User, "role"> | null> => {
		if (!(await cookies()).has("token")) return null;

		const response = await apiFetcher("users/auth/verify-user", {
			signal: AbortSignal.timeout(10000),
		});
		if (response.status === 401) return null;
		if (!response.ok) throw new Error("Serviço de autenticação indisponível");

		const { _id, name, email, salary } = (await response.json()) as User;
		return { _id, name, email, salary };
	},
);

export async function requireSession() {
	const session = await readSession();
	if (!session) redirect("/login");
	return session;
}
