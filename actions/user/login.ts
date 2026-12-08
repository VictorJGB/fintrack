"use server";

import { cookies } from "next/headers";
import { apiFetcher } from "@/utils/api";

type Credentials = { email: string; password: string };

export default async function Login(body: Credentials) {
	const response = await apiFetcher("users/auth/login", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(10000),
	});

	if (!response.ok) {
		if (response.status === 400 || response.status === 401) {
			return { ok: false, message: "E-mail ou senha inválidos" };
		}
		if (response.status === 429) {
			return {
				ok: false,
				message: "Muitas tentativas. Tente novamente mais tarde.",
			};
		}
		return { ok: false, message: "Serviço de autenticação indisponível" };
	}

	const header = response.headers
		.getSetCookie()
		.find((value) => value.startsWith("token="));
	const token = header?.match(/^token=([\w-]+\.[\w-]+\.[\w-]+)(?:;|$)/)?.[1];
	if (!token)
		return {
			ok: false,
			message: "O serviço de autenticação não iniciou uma sessão",
		};

	(await cookies()).set("token", token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge: 2 * 60 * 60,
	});

	return { ok: true };
}
