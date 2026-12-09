import assert from "node:assert/strict";
import { test } from "node:test";
import { QueryClient } from "@tanstack/react-query";
import {
	formatDashboardDay,
	recipientChartData,
} from "../lib/dashboard-charts";
import {
	DASHBOARD_QUERY_KEY,
	invalidateFinancialQueries,
} from "../lib/react-query";

test("financial mutations invalidate the active cache's list and aggregated dashboard", async () => {
	const client = new QueryClient();
	client.setQueryData(["expenses", "monthly", "1"], []);
	client.setQueryData(DASHBOARD_QUERY_KEY, {});
	client.setQueryData(["recipients", ""], []);
	await invalidateFinancialQueries(client, ["expenses"]);
	assert.equal(
		client.getQueryState(["expenses", "monthly", "1"])?.isInvalidated,
		true,
	);
	assert.equal(client.getQueryState(DASHBOARD_QUERY_KEY)?.isInvalidated, true);
	assert.equal(client.getQueryState(["recipients", ""])?.isInvalidated, false);
	client.clear();
});

test("recipient chart labels handle blank names, accents and more than five groups", () => {
	const series = recipientChartData([
		{ recipient: null, amount: 10 },
		...Array.from({ length: 5 }, () => ({
			recipient: "João & Família",
			amount: 20,
		})),
	]);
	assert.equal(series[0].label, "Sem destinatário");
	assert.equal(series[1].label, "João & Família");
	assert.equal(series[5].color, series[0].color);
	assert.equal(new Set(series.map(({ id }) => id)).size, 6);
});

test("formats an aggregated day without moving it into the previous day", () => {
	assert.match(formatDashboardDay("2025-02-01"), /^1\D/);
	assert.match(formatDashboardDay("2025-02-01", true), /2025/);
});
