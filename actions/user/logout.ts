"use server";

import { cookies } from "next/headers";
import { apiFetcher } from "@/utils/api";

export default async function Logout() {
	const store = await cookies();
	let revoked = true;

	try {
		if (store.has("token")) {
			const response = await apiFetcher("users/auth/logout", {
				method: "POST",
				signal: AbortSignal.timeout(5000),
			});
			revoked = response.ok;
		}
	} catch {
		revoked = false;
	} finally {
		store.delete("token");
	}

	return { revoked };
}
