import { apiFetcher } from "@/utils/api";

async function forward(path: string, init?: RequestInit) {
	try {
		const response = await apiFetcher(path, init);
		const headers = new Headers({ "Cache-Control": "no-store" });
		for (const name of ["Content-Type", "Content-Disposition"]) {
			const value = response.headers.get(name);
			if (value) headers.set(name, value);
		}
		return new Response(response.body, { status: response.status, headers });
	} catch {
		return Response.json(
			{ message: "Serviço de backup indisponível" },
			{ status: 502 },
		);
	}
}

export async function GET() {
	return forward("backup");
}

export async function POST(request: Request) {
	const origin = request.headers.get("Origin");
	if (
		!origin ||
		URL.parse(origin)?.host !== request.headers.get("Host") ||
		request.headers.get("Sec-Fetch-Site") === "cross-site"
	) {
		return Response.json(
			{ message: "Origem da requisição inválida" },
			{ status: 403 },
		);
	}
	if (request.headers.get("Content-Type") !== "text/csv" || !request.body) {
		return Response.json(
			{ message: "Envie um arquivo CSV do Fintrack" },
			{ status: 400 },
		);
	}

	const preview = new URL(request.url).searchParams.get("preview") === "true";
	const confirmation = request.headers.get("X-Confirm-Backup-Restore") ?? "";
	const init: RequestInit & { duplex: "half" } = {
		method: "POST",
		headers: {
			"Content-Type": "text/csv",
			"X-Confirm-Backup-Restore": confirmation,
		},
		body: request.body,
		duplex: "half",
	};
	return forward(preview ? "backup?preview=true" : "backup", init);
}
