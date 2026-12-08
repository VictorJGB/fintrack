"use server";

import { readSession } from "@/lib/session";

export default async function verifyUser() {
	try {
		return await readSession();
	} catch {
		throw new Error("Serviço de autenticação indisponível");
	}
}
