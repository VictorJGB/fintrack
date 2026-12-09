import type { RecipientTotal } from "@/interfaces/dashboard";

const dayFormat: Intl.DateTimeFormatOptions = {
	day: "numeric",
	month: "short",
	timeZone: "UTC",
};
const shortDate = new Intl.DateTimeFormat("pt-BR", dayFormat);
const fullDate = new Intl.DateTimeFormat("pt-BR", {
	...dayFormat,
	year: "numeric",
});

export function formatDashboardDay(date: string, includeYear = false) {
	return (includeYear ? fullDate : shortDate).format(new Date(date));
}

export function recipientChartData(recipients: RecipientTotal[]) {
	return recipients.map(({ recipient, amount }, index) => {
		const id = `recipient-${index}`;
		return {
			id,
			label: recipient || "Sem destinatário",
			value: amount,
			fill: `var(--color-${id})`,
			color: `var(--chart-${(index % 5) + 1})`,
		};
	});
}
