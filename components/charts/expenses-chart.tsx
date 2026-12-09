"use client";

import { useDashboard } from "@/hooks/use-dashboard";
import { formatDashboardDay } from "@/lib/dashboard-charts";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { formatToBRL } from "@/utils/formatters";
import { Skeleton } from "../ui/skeleton";

const chartConfig = {
	amount: {
		label: "Despesa",
	},
	expenses: {
		label: "Despesa",
		color: "var(--destructive)",
	},
} satisfies ChartConfig;

interface Props {
	className?: string;
}

export default function ExpensesChart({ className }: Props) {
	const { data: dashboard, isPending } = useDashboard();
	const data = dashboard?.dailyExpenses;

	return (
		<Card className={cn("rounded-2xl", className)}>
			<CardHeader>
				<CardTitle>Total de despesas</CardTitle>
				<CardDescription>Despesas do mês</CardDescription>
			</CardHeader>
			<CardContent>
				{isPending && <Skeleton className="h-[300px] rounded-2xl" />}

				{data?.length === 0 && (
					<p className="size-full text-center text-medium text-muted-foreground">
						Nenhuma despesa encontrada
					</p>
				)}

				{!!data?.length && (
					<ChartContainer
						config={chartConfig}
						className="aspect-auto h-[250px] w-full"
					>
						<BarChart
							accessibilityLayer
							data={data}
							margin={{
								left: 12,
								right: 12,
							}}
						>
							<CartesianGrid vertical={false} />
							<XAxis
								dataKey="date"
								tickLine={false}
								axisLine={false}
								tickMargin={10}
								tickFormatter={(value) => formatDashboardDay(value)}
							/>
							<ChartTooltip
								content={
									<ChartTooltipContent
										className="w-[150px]"
										nameKey="amount"
										formatter={(value) => {
											if (typeof value !== "number") return null;
											return (
												<div className="flex items-center justify-center gap-2">
													<strong className="text-destructive">
														Despesa:{" "}
													</strong>
													<span>{formatToBRL(value)}</span>
												</div>
											);
										}}
										labelFormatter={(value) => {
											if (
												typeof value !== "string" &&
												typeof value !== "number"
											)
												return value;
											return formatDashboardDay(String(value), true);
										}}
									/>
								}
							/>
							<Bar dataKey="amount" fill="var(--color-expenses)" radius={8} />
						</BarChart>
					</ChartContainer>
				)}
			</CardContent>
		</Card>
	);
}
