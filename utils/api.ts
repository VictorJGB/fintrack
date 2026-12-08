import "server-only";

import { cookies } from "next/headers";

export async function apiFetcher(
	input: string,
	init?: RequestInit,
): Promise<Response> {
	const apiBaseUrl = process.env.ENVIRONMENT
		? process.env.API_URL
		: process.env.API_DEV_URL;
	if (!apiBaseUrl) throw new Error("Endereço da API indisponível");

	const base = new URL(`${apiBaseUrl.replace(/\/+$/, "")}/`);
	const url = new URL(input, base);
	if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
		throw new Error("Rota da API inválida");
	}

	const token = (await cookies()).get("token")?.value;
	const headers = new Headers(init?.headers);
	headers.delete("Cookie");
	if (token) headers.set("Cookie", `token=${encodeURIComponent(token)}`);

	return fetch(url, {
		...init,
		headers,
		cache: "no-store",
		redirect: "error",
	});
}
