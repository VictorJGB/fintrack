import InvoiceList from "@/components/invoices/invoice-list";
import { requireSession } from "@/lib/session";

export default async function InvoicesPage() {
	await requireSession();
	return (
		<div className="size-full px-4 sm:px-10">
			<h1 className="container text-center text-2xl font-bold md:text-start">
				Faturas pendentes
			</h1>
			<InvoiceList pending />
		</div>
	);
}
