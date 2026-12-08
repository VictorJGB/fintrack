"use client";

import { Button } from "@/components/ui/button";

export default function ProtectedError({ reset }: { reset: () => void }) {
	return (
		<div className="flex flex-col items-center gap-4 p-8 text-center">
			<p role="alert">
				Não foi possível carregar esta página. Tente novamente em instantes.
			</p>
			<Button onClick={reset}>Tentar novamente</Button>
		</div>
	);
}
