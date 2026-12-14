import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
	formatInvoiceMonth,
	invoiceAmount,
	invoicePaymentSelection,
} from "../lib/invoices";
import { appLinks } from "../utils/routes";

const items = [
	{ expenseId: "one", description: "Compra 1", amount: 10.25, max: 2 },
	{ expenseId: "two", description: "Compra 2", amount: 5.99, max: 1 },
];

test("defaults each invoice item to one installment and applies selected advances", () => {
	assert.deepEqual(invoicePaymentSelection(items, {}), { one: 1, two: 1 });
	assert.deepEqual(invoicePaymentSelection(items, { one: 2 }), {
		one: 2,
		two: 1,
	});
	assert.equal(invoiceAmount(items, { one: 2 }), 26.49);
	assert.equal(invoiceAmount([{ ...items[0], paidInstallments: 2 }]), 20.5);
});

test("does not submit invalid, unavailable or out-of-range installments", () => {
	for (const one of [0, -1, 2.5, 3, Number.NaN]) {
		assert.equal(invoicePaymentSelection(items, { one }), null);
	}
	assert.equal(invoicePaymentSelection([{ ...items[0], max: 0 }], {}), null);
	assert.equal(invoicePaymentSelection([], {}), null);
});

test("the sidebar links to open and pending invoices", () => {
	const navigation = appLinks.find(({ href }) => href === "/invoices");
	assert.deepEqual(
		navigation?.children?.map(({ href }) => href),
		["/invoices", "/invoices/pending"],
	);
	assert.equal(formatInvoiceMonth("2027-01"), "01/2027");
});
