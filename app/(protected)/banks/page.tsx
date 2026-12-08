import { requireSession } from "@/lib/session";
import BanksTable from "@/components/tables/banks";

export default async function BanksPage() {
	await requireSession();
	return (
		<div className="px-4 sm:px-10 size-full flex flex-col items-start justify-start">
			<h1 className="container text-2xl font-bold text-center md:text-start">Meus bancos</h1>
			<BanksTable />
		</div>
	);
}
