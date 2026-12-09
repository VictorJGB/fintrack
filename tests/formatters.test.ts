import { strict as assert } from "node:assert";
import { test } from "node:test";
import { Capitalize, formatDateToPTBR, formatToBRL } from "../utils/formatters";
import { appLinks } from "../utils/routes";

test("formats positive, negative and zero values as Brazilian reais", () => {
	assert.equal(formatToBRL(1234.5).replace(/\s/gu, " "), "R$ 1.234,50");
	assert.equal(formatToBRL(-10.75).replace(/\s/gu, " "), "-R$ 10,75");
	assert.equal(formatToBRL(0).replace(/\s/gu, " "), "R$ 0,00");
});

test("formats the date consistently for Date and ISO input", () => {
	const date = new Date(2025, 2, 14, 12);
	assert.equal(formatDateToPTBR(date), formatDateToPTBR(date.toISOString()));
	assert.match(formatDateToPTBR(date), /14.*mar/i);
});

test("capitalizes the first character and preserves the remaining text", () => {
	assert.equal(Capitalize("ábaco"), "Ábaco");
	assert.equal(Capitalize(""), "");
});

test("navigation exposes each financial screen and assigns expense pagination defaults", () => {
	const locations = appLinks.flatMap((link) => [
		link.href,
		...(link.children ?? []).map((child) => child.href),
	]);
	for (const path of [
		"/",
		"/expenses/monthly",
		"/expenses/fixed",
		"/expenses/planned",
		"/incomes",
		"/recipients",
		"/banks",
		"/reports",
		"/backup",
	]) {
		assert.ok(locations.includes(path), path);
	}
	const expenses = appLinks.find((link) => link.label === "Despesas");
	assert.ok(expenses?.children?.every((link) => link.urlParams?.page === "1"));
});
