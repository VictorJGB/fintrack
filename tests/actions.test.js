import {
	afterEach,
	beforeEach,
	describe,
	expect,
	mock,
	spyOn,
	test,
} from "bun:test";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const renderChildren = ({ children }) => children;
const renderSeries = ({ data, children }) =>
	createElement("div", { "data-series": JSON.stringify(data) }, children);
const renderNothing = () => null;

mock.module("next/link", () => ({
	default: ({ children, ...props }) => createElement("a", props, children),
}));
mock.module("recharts", () => ({
	ResponsiveContainer: renderChildren,
	BarChart: renderSeries,
	PieChart: renderChildren,
	Bar: renderNothing,
	CartesianGrid: renderNothing,
	XAxis: renderNothing,
	Tooltip: renderNothing,
	Legend: renderNothing,
	Pie: renderSeries,
}));

const cookieStore = {
	get: mock(() => ({ value: "test-token" })),
	has: mock(() => true),
	set: mock(),
	delete: mock(),
};
mock.module("server-only", () => ({}));
mock.module("next/headers", () => ({ cookies: async () => cookieStore }));
mock.module("next/navigation", () => ({
	useRouter: () => ({ replace: mock() }),
	usePathname: () => "/",
	redirect: (path) => {
		throw new Error(`Redirect: ${path}`);
	},
}));

const { apiFetcher } = await import("../utils/api");
const { default: login } = await import("../actions/user/login");
const { default: logout } = await import("../actions/user/logout");
const { default: verifyUser } = await import("../actions/user/verify-user");
const { requireSession } = await import("../lib/session");
const { default: getExpenses } = await import(
	"../actions/expenses/get-expenses"
);
const { default: updateExpense } = await import(
	"../actions/expenses/update-expense"
);
const { default: updateManyExpenses } = await import(
	"../actions/expenses/update-many-expenses"
);
const { default: getFixedExpenses } = await import(
	"../actions/fixed-expenses/get-fixed-expenses"
);
const { default: getPlannedExpenses } = await import(
	"../actions/planneed-expenses/get-planned-expenses"
);
const { default: getIncomes } = await import("../actions/incomes/get-incomes");
const { default: getRecipients } = await import(
	"../actions/recipients/get-recipients"
);
const { getBanks, getBankDirectory, saveBank } = await import(
	"../actions/banks"
);
const { default: importExpenses } = await import(
	"../actions/expenses/import-expenses"
);
const { default: importIncomes } = await import(
	"../actions/incomes/import-incomes"
);
const { default: getReports } = await import("../actions/reports/get-reports");
const backupRoute = await import("../app/api/backup/route");
const invoiceActions = await import("../actions/invoices");
const { default: getDashboard } = await import(
	"../actions/dashboard/get-dashboard"
);
const { DASHBOARD_QUERY_KEY } = await import("../lib/react-query");

const temporaryEnv = {
	ENVIRONMENT: process.env.ENVIRONMENT,
	API_URL: process.env.API_URL,
};
let fetchMock;

beforeEach(() => {
	process.env.ENVIRONMENT = "test";
	process.env.API_URL = "https://api.example.test/api";
	cookieStore.get.mockReturnValue({ value: "test-token" });
	cookieStore.has.mockReturnValue(true);
	cookieStore.set.mockClear();
	cookieStore.delete.mockClear();
	fetchMock = spyOn(globalThis, "fetch").mockImplementation(() => {
		throw new Error("Unexpected outbound request");
	});
});

afterEach(() => {
	fetchMock.mockRestore();
	for (const [key, value] of Object.entries(temporaryEnv)) {
		if (value === undefined) delete process.env[key];
		else process.env[key] = value;
	}
});

function respond(data = {}, status = 200, headers) {
	fetchMock.mockImplementationOnce(async () =>
		Response.json(data, { status, headers }),
	);
}

function requestedUrl() {
	return new URL(fetchMock.mock.lastCall[0]);
}

describe("authenticated frontend requests", () => {
	test("forwards only the session cookie, with cache and redirects disabled", async () => {
		respond();
		await apiFetcher("banks", {
			headers: { Cookie: "unrelated=secret", Accept: "application/json" },
		});
		expect(requestedUrl().pathname).toBe("/api/banks");
		const [, init] = fetchMock.mock.lastCall;
		expect(init.headers.get("cookie")).toBe("token=test-token");
		expect(init.headers.get("accept")).toBe("application/json");
		expect(init.cache).toBe("no-store");
		expect(init.redirect).toBe("error");
	});

	test.each(["https://external.example.test/api/banks", "../private"])(
		"rejects a URL outside the API base (%s)",
		async (path) => {
			await expect(apiFetcher(path)).rejects.toThrow();
			expect(fetchMock).not.toHaveBeenCalled();
		},
	);

	test("stores a successful sign-in token with protected cookie attributes", async () => {
		respond({}, 200, { "Set-Cookie": "token=test.valid.jwt; Path=/" });
		expect(
			await login({ email: "user@example.test", password: "test-password" }),
		).toEqual({ ok: true });
		expect(cookieStore.set).toHaveBeenCalledWith("token", "test.valid.jwt", {
			httpOnly: true,
			sameSite: "lax",
			secure: process.env.NODE_ENV === "production",
			path: "/",
			maxAge: 7200,
		});
	});

	test("keeps the current cookie when credentials fail, rate limits apply or a response has no token", async () => {
		for (const status of [401, 429, 200]) {
			respond({}, status);
			expect(
				(await login({ email: "user@example.test", password: "wrong" })).ok,
			).toBe(false);
		}
		expect(cookieStore.set).not.toHaveBeenCalled();
	});

	test("clears the local cookie even when upstream revocation fails", async () => {
		respond({}, 503);
		expect(await logout()).toEqual({ revoked: false });
		expect(requestedUrl().pathname).toBe("/api/users/auth/logout");
		expect(cookieStore.delete).toHaveBeenCalledWith("token");
	});

	test("recognizes an expired session and distinguishes a verification outage", async () => {
		respond({}, 401);
		expect(await verifyUser()).toBeNull();
		respond({}, 503);
		await expect(verifyUser()).rejects.toThrow();
	});

	test("redirects requests with no session before any upstream call", async () => {
		cookieStore.has.mockReturnValue(false);
		await expect(requireSession()).rejects.toThrow("Redirect: /login");
		expect(fetchMock).not.toHaveBeenCalled();
	});

	test("returns only the session profile fields intended for the client", async () => {
		respond({
			_id: "one",
			name: "Test",
			email: "user@example.test",
			salary: 200,
			role: "admin",
		});
		expect(await verifyUser()).toEqual({
			_id: "one",
			name: "Test",
			email: "user@example.test",
			salary: 200,
		});
	});
});

describe("financial action contracts", () => {
	test("preserves page and search when filtering monthly expenses by period", async () => {
		respond({ page: 3, data: [] });
		expect(await getExpenses("3", "current", "20", "café & chá")).toEqual({
			page: 3,
			data: [],
		});
		expect(Object.fromEntries(requestedUrl().searchParams)).toEqual({
			page: "3",
			period: "current",
			items_per_page: "20",
			search: "café & chá",
		});
	});

	test("sends explicit null to clear the bank link", async () => {
		respond();
		await updateExpense({ id: "expense", formData: { bank: null } });
		expect(requestedUrl().pathname).toBe("/api/expenses/expense");
		expect(JSON.parse(fetchMock.mock.lastCall[1].body)).toEqual({ bank: null });
	});

	test("sends only installment changes to the bulk payment endpoint", async () => {
		respond();
		const changes = [{ _id: "expense", installments_paid: 2 }];
		await updateManyExpenses(changes);
		expect(requestedUrl().pathname).toBe("/api/expenses");
		expect(fetchMock.mock.lastCall[1].method).toBe("PATCH");
		expect(JSON.parse(fetchMock.mock.lastCall[1].body)).toEqual(changes);
	});

	test("uses the fixed, planned and income endpoints with their pagination", async () => {
		for (const [action, args, pathname] of [
			[getFixedExpenses, ["2", "10"], "/api/expenses/fixed"],
			[getPlannedExpenses, ["2", "10"], "/api/expenses/planned"],
			[getIncomes, ["2", "10", "current"], "/api/incomes"],
		]) {
			respond({ data: [] });
			await action(...args);
			expect(requestedUrl().pathname).toBe(pathname);
			expect(requestedUrl().searchParams.get("page")).toBe("2");
		}
	});

	test("encodes recipient and bank search and selects the bank editing method", async () => {
		for (const action of [getRecipients, getBanks]) {
			respond([]);
			await action("A&B");
			expect(requestedUrl().searchParams.get("search")).toBe("A&B");
		}
		respond();
		await saveBank({ legal_name: "Banco", code: 0 }, "bank");
		expect(requestedUrl().pathname).toBe("/api/banks/bank");
		expect(fetchMock.mock.lastCall[1].method).toBe("PATCH");
		expect(JSON.parse(fetchMock.mock.lastCall[1].body).code).toBe(0);
	});

	test("filters incomplete records from the public bank directory", async () => {
		const bank = {
			ispb: "00000000",
			code: 1,
			name: "BB",
			fullName: "Banco do Brasil",
		};
		respond([bank, { ispb: "123", name: "Missing legal name" }]);
		expect(await getBankDirectory()).toEqual([bank]);
		expect(requestedUrl().hostname).toBe("brasilapi.com.br");
	});

	test.each([
		[importExpenses, "/api/expenses/import-excel"],
		[importIncomes, "/api/incomes/import-excel"],
	])(
		"forwards the XLSX form and surfaces server validation errors",
		async (action, path) => {
			const form = new FormData();
			form.set("file", new File(["fixture"], "statement.xlsx"));
			respond({ message: "Imported" });
			await expect(action(form)).resolves.toBe("Imported");
			expect(requestedUrl().pathname).toBe(path);
			expect(fetchMock.mock.lastCall[1].body).toBe(form);
			expect(fetchMock.mock.lastCall[1].headers.has("Content-Type")).toBe(
				false,
			);
			respond({ message: "Invalid worksheet" }, 400);
			await expect(action(form)).rejects.toThrow("Invalid worksheet");
		},
	);

	test("downloads a PDF with the dates and filename from the report contract", async () => {
		fetchMock.mockResolvedValueOnce(
			new Response("%PDF-test", {
				headers: {
					"content-type": "application/pdf",
					"content-disposition": 'attachment; filename="despesas.pdf"',
				},
			}),
		);
		const { blob, filename } = await getReports(
			"expenses",
			new Date(2025, 0, 1),
			new Date(2025, 0, 31),
		);
		expect(filename).toBe("despesas.pdf");
		expect(await blob.text()).toBe("%PDF-test");
		expect(Object.fromEntries(requestedUrl().searchParams)).toEqual({
			initial_date: "2025-01-01",
			final_date: "2025-01-31",
		});
	});
});

describe("backup route", () => {
	function upload(origin, config = {}) {
		return new Request(
			`https://app.example.test/api/backup${config.preview ? "?preview=true" : ""}`,
			{
				method: "POST",
				headers: {
					Host: "app.example.test",
					Origin: origin,
					"Content-Type": "text/csv",
					...(config.confirm ? { "X-Confirm-Backup-Restore": "replace" } : {}),
				},
				body: "backup,test",
			},
		);
	}

	test("rejects a cross-origin restore before reaching the API", async () => {
		const response = await backupRoute.POST(
			upload("https://other.example.test", { confirm: true }),
		);
		expect(response.status).toBe(403);
		expect(fetchMock).not.toHaveBeenCalled();
	});

	test("streams the preview upload and forwards the API result", async () => {
		respond({ counts: { banks: 1 } });
		const response = await backupRoute.POST(
			upload("https://app.example.test", { preview: true }),
		);
		expect(await response.json()).toEqual({ counts: { banks: 1 } });
		expect(requestedUrl().searchParams.get("preview")).toBe("true");
		const [, init] = fetchMock.mock.lastCall;
		expect(await new Response(init.body).text()).toBe("backup,test");
		expect(init.headers.get("X-Confirm-Backup-Restore")).toBe("");
	});

	test("preserves the filename for the private CSV download", async () => {
		fetchMock.mockResolvedValueOnce(
			new Response("backup,test", {
				headers: {
					"Content-Type": "text/csv",
					"Content-Disposition": 'attachment; filename="backup.csv"',
				},
			}),
		);
		const response = await backupRoute.GET();
		expect(response.headers.get("Content-Disposition")).toBe(
			'attachment; filename="backup.csv"',
		);
		expect(response.headers.get("Cache-Control")).toBe("no-store");
		expect(await response.text()).toBe("backup,test");
	});
});

describe("financial UI", () => {
	test("expense template help documents the optional bank and correct installment header", async () => {
		const { InfoTable } = await import(
			"../components/dialogs/expenses/import-expenses/template-info"
		);
		const markup = renderToStaticMarkup(createElement(InfoTable));
		expect(markup).toContain(">bank<");
		expect(markup).toContain("Meus bancos");
		expect(markup).toContain("sem banco");
		expect(markup).toContain(">amount_per_installment<");
	});

	function render(Component) {
		const client = new QueryClient();
		return renderToStaticMarkup(
			createElement(QueryClientProvider, { client }, createElement(Component)),
		);
	}

	test("login renders password-manager fields and masks the password by default", async () => {
		const { default: LoginForm } = await import(
			"../components/auth/login-form"
		);
		const markup = render(LoginForm);
		expect(markup).toContain('autoComplete="username"');
		expect(markup).toContain('autoComplete="current-password"');
		expect(markup).toContain('type="password"');
	});

	test("backup renders a CSV picker and keeps review disabled until a file is selected", async () => {
		const { default: BackupPanel } = await import(
			"../components/backup/backup-panel"
		);
		const markup = render(BackupPanel);
		expect(markup).toContain('accept=".csv,text/csv"');
		expect(markup).toContain("Baixar CSV");
		expect(markup).toMatch(/<button[^>]*disabled=""[^>]*>.*?Revisar backup/);
	});
});

describe("dashboard", () => {
	const summary = {
		totals: {
			monthlyExpenses: 20,
			fixedExpenses: 80,
			plannedExpenses: 50,
			expenses: 150,
			personalExpenses: 80,
			income: 250,
			salary: 400,
			balance: 570,
		},
		dailyExpenses: [],
		dailyIncomes: [],
		recipients: [],
	};

	test("fetches the summary through a single authenticated action", async () => {
		respond(summary);
		expect(await getDashboard()).toEqual(summary);
		expect(requestedUrl().pathname).toBe("/api/dashboard");
		expect(fetchMock).toHaveBeenCalledTimes(1);
		respond({}, 503);
		await expect(getDashboard()).rejects.toThrow();
	});

	test("renders dashboard cards and charts from one shared cache entry", async () => {
		const { default: SectionCards } = await import(
			"../components/section-cards"
		);
		const { default: IncomesChart } = await import(
			"../components/charts/incomes-chart"
		);
		const { default: ExpensesChart } = await import(
			"../components/charts/expenses-chart"
		);
		const { default: GroupedExpensesChart } = await import(
			"../components/charts/grouped-expenses-chart"
		);
		const client = new QueryClient();
		client.setQueryData(DASHBOARD_QUERY_KEY, {
			...summary,
			dailyIncomes: [{ date: "2025-01-08", amount: 250 }],
			dailyExpenses: [{ date: "2025-01-09", amount: 20 }],
			recipients: [{ recipient: "Família", amount: 20 }],
		});
		const markup = renderToStaticMarkup(
			createElement(
				QueryClientProvider,
				{ client },
				createElement(SectionCards),
				createElement(IncomesChart),
				createElement(ExpensesChart),
				createElement(GroupedExpensesChart),
			),
		);
		expect(markup).toContain("570,00");
		expect(markup).toContain("150,00");
		expect(markup).toContain("250,00");
		expect(markup).toContain("400,00");
		expect(markup).toContain("2025-01-08");
		expect(markup).toContain("2025-01-09");
		expect(markup).toContain("Família");
		expect(client.getQueryCache().getAll()).toHaveLength(1);
		expect(fetchMock).not.toHaveBeenCalled();
		client.clear();
	});
});

describe("invoice workflow", () => {
	test("shows the invoice shortcut and the expenses and total in a payment review", async () => {
		const { PayInvoiceDialog } = await import(
			"../components/invoices/invoice-dialogs"
		);
		const dialogs = await import("../components/ui/dialog");
		const client = new QueryClient();
		const render = (props) =>
			renderToStaticMarkup(
				createElement(
					QueryClientProvider,
					{ client },
					createElement(PayInvoiceDialog, props),
				),
			);
		expect(render({ triggerClassName: "ml-auto" })).toContain("Pagar faturas");
		const content = spyOn(dialogs, "DialogContent").mockImplementation(
			({ children }) => children,
		);
		try {
			const item = {
				expenseId: "expense",
				description: "Mercado",
				amount: 10.25,
				max: 2,
			};
			const invoice = {
				_id: "invoice",
				bankName: "Banco",
				month: "2027-01",
				status: "closed",
				items: [item],
			};
			client.setQueryData(["invoices", "payment", invoice._id], [item]);
			const markup = render({ invoice, dismiss: () => {} });
			expect(markup).toContain("Mercado");
			expect(markup).toContain("10,25");
			expect(markup).toContain("01/2027");
			expect(markup).toContain("Confirmar pagamento");
		} finally {
			content.mockRestore();
			client.clear();
		}
	});

	test("opens, closes and pays invoices using distinct requests", async () => {
		respond({ _id: "invoice" }, 201);
		await invoiceActions.saveInvoice({
			bankId: "bank",
			month: "2027-01",
			expenseIds: ["expense"],
		});
		expect(requestedUrl().pathname).toBe("/api/invoices");
		expect(fetchMock.mock.lastCall[1].method).toBe("POST");

		respond();
		await invoiceActions.closeInvoice("invoice");
		expect(requestedUrl().pathname).toBe("/api/invoices/invoice/close");
		expect(fetchMock.mock.lastCall[1].body).toBeUndefined();

		respond();
		await invoiceActions.payInvoice("invoice", { expense: 2 });
		expect(requestedUrl().pathname).toBe("/api/invoices/invoice/payment");
		expect(JSON.parse(fetchMock.mock.lastCall[1].body)).toEqual({
			payments: { expense: 2 },
		});
	});

	test("separates open invoices from closed invoices and paid history", async () => {
		const { default: InvoiceList } = await import(
			"../components/invoices/invoice-list"
		);
		const client = new QueryClient();
		const item = { expenseId: "expense", description: "Compra", amount: 25 };
		client.setQueryData(
			["invoices"],
			["open", "closed", "paid"].map((status) => ({
				_id: status,
				status,
				bankName: status + " bank",
				month: "2027-01",
				items: [item],
				total: 25,
			})),
		);
		const render = (pending) =>
			renderToStaticMarkup(
				createElement(
					QueryClientProvider,
					{ client },
					createElement(InvoiceList, { pending }),
				),
			);
		const open = render(false);
		expect(open).toContain("open bank");
		expect(open).toContain("Fechar fatura");
		expect(open).not.toContain("closed bank");
		const pending = render(true);
		expect(pending).toContain("closed bank");
		expect(pending).toContain("paid bank");
		expect(pending).toContain("Pagar fatura");
		expect(pending).not.toContain("Fechar fatura");
		client.clear();
	});

	test("excludes reserved expenses from the standalone payment action", async () => {
		respond({ data: [] });
		await getExpenses(undefined, undefined, undefined, undefined, true);
		expect(requestedUrl().searchParams.get("unreserved")).toBe("true");
	});
});

describe("Excel import selection", () => {
	test("accepts XLSX files even when the browser omits the media type", async () => {
		const { validateSpreadsheet } = await import("../components/file-uploader");
		expect(
			validateSpreadsheet(new File(["fixture"], "despesas.Xlsx")),
		).toBeNull();
		expect(
			validateSpreadsheet(
				new File(["fixture"], "despesas.xlsx", {
					type: "application/octet-stream",
				}),
			),
		).toBeNull();
		expect(
			validateSpreadsheet(new File(["fixture"], "despesas.csv")),
		).toContain(".xlsx");
		expect(
			validateSpreadsheet(new File(["fixture"], "despesas.xlsx"), 1),
		).not.toBeNull();
	});

	test("import buttons reflect the selected spreadsheet in both forms", async () => {
		const forms = await import("react-hook-form");
		const actualUseForm = forms.useForm;
		const watchSpy = spyOn(forms, "useWatch");
		const dialogs = await import("../components/ui/dialog");
		const { default: expenses } = await import(
			"../components/dialogs/expenses/import-expenses"
		);
		const { default: incomes } = await import(
			"../components/dialogs/incomes/import-incomes"
		);
		let files = [];
		const formSpy = spyOn(forms, "useForm").mockImplementation((options) =>
			actualUseForm(
				"files" in (options?.defaultValues ?? {})
					? { ...options, defaultValues: { files } }
					: options,
			),
		);
		const dialogSpy = spyOn(dialogs, "DialogContent").mockImplementation(
			({ children }) => children,
		);

		try {
			for (const Component of [expenses, incomes]) {
				const client = new QueryClient();
				const render = () =>
					renderToStaticMarkup(
						createElement(
							QueryClientProvider,
							{ client },
							createElement(Component),
						),
					).match(/<button[^>]*type="submit"[^>]*>/)?.[0];
				files = [];
				expect(render()).toMatch(/\sdisabled=""/);
				files = [new File(["fixture"], "despesas.xlsx")];
				expect(render()).toBeDefined();
				expect(render()).not.toMatch(/\sdisabled=""/);
				expect(watchSpy).toHaveBeenCalledWith(
					expect.objectContaining({ name: "files" }),
				);
				files = [];
				expect(render()).toMatch(/\sdisabled=""/);
				client.clear();
			}
		} finally {
			watchSpy.mockRestore();
			dialogSpy.mockRestore();
			formSpy.mockRestore();
		}
	});
});
