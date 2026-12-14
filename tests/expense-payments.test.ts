import assert from "node:assert/strict";
import { test } from "node:test";
import type Expense from "../interfaces/expense";
import {
	paymentChanges,
	preparePayments,
	setPaidInstallments,
} from "../lib/expense-payments";

const expense: Expense = {
	_id: "expense",
	date: new Date(2025, 0, 10),
	company: "Market",
	description: "Groceries",
	recipient: "Eu",
	bank: { _id: "bank", legal_name: "Banco" },
	installments: 2,
	installments_paid: 1,
	amount_per_installment: 25,
	total_amount: 50,
};

test("preparing a payment advances one installment without mutating the original expense", () => {
	const [payment] = preparePayments([expense]);
	assert.equal(payment.installments_paid, 2);
	assert.equal(expense.installments_paid, 1);
	assert.equal(payment.bank, expense.bank);
	assert.equal(preparePayments([payment])[0].installments_paid, 2);
});

test("manual installment changes stay between zero and the purchase installment count", () => {
	assert.equal(setPaidInstallments(expense, -1).installments_paid, 0);
	assert.equal(setPaidInstallments(expense, 12).installments_paid, 2);
	assert.equal(setPaidInstallments(expense, 1).installments_paid, 1);
});

test("bulk payment payload leaves bank and financial fields out", () => {
	assert.deepEqual(paymentChanges(preparePayments([expense])), [
		{ _id: "expense", installments_paid: 2 },
	]);
});

test("bulk payment can guard against stale installment counts", () => {
	assert.deepEqual(paymentChanges(preparePayments([expense]), [expense]), [
		{ _id: "expense", installments_paid: 2, expected_installments_paid: 1 },
	]);
});
