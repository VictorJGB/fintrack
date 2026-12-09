"use client";
import { Pie, PieChart } from "recharts";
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
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useDashboard } from "@/hooks/use-dashboard";
import { recipientChartData } from "@/lib/dashboard-charts";
import { formatToBRL } from "@/utils/formatters";

interface Props {
	className?: string;
}

export default function GroupedExpensesChart({ className }: Props) {
	const { data, isPending } = useDashboard();
	const chartData = recipientChartData(data?.recipients ?? []);
	const chartConfig: ChartConfig = Object.fromEntries(
		chartData.map(({ id, label, color }) => [id, { label, color }]),
	);

	return (
		<Card className={cn("flex flex-col rounded-2xl", className)}>
			<CardHeader className="items-center pb-0">
				<CardTitle>Despesas por destinatário</CardTitle>
				<CardDescription>
					Visualize o total de despesas de cada destinatário
				</CardDescription>
			</CardHeader>
			<CardContent className="flex-1 pb-0">
				{isPending && <Skeleton className="h-[300px] w-full rounded-2xl" />}
				{data && chartData.length === 0 && (
					<p className="size-full text-center text-medium text-muted-foreground">
						Nenhuma despesa encontrada
					</p>
				)}
				{chartData.length > 0 && (
					<ChartContainer
						config={chartConfig}
						className="mx-auto aspect-square max-h-[300px] w-full [&_.recharts-pie-label-text]:fill-foreground pb-0"
					>
						<PieChart>
							<ChartTooltip
								content={
									<ChartTooltipContent
										hideLabel
										formatter={(value, name) => {
											const amount = formatToBRL(Number(value));
											const recipient =
												chartConfig[String(name)]?.label ?? String(name);
											return (
												<span>
													{recipient}: <strong>{amount}</strong>
												</span>
											);
										}}
										labelFormatter={(value) => formatToBRL(Number(value))}
									/>
								}
							/>
							<Pie
								data={chartData}
								dataKey="value"
								nameKey="id"
								label={({ payload, ...props }) => {
									return (
										<text
											cx={props.cx}
											cy={props.cy}
											x={props.x}
											y={props.y}
											textAnchor={props.textAnchor}
											dominantBaseline={props.dominantBaseline}
											className="fill-foreground"
										>
											{formatToBRL(payload.value)}
										</text>
									);
								}}
							/>
							<ChartLegend
								content={
									<ChartLegendContent
										nameKey="id"
										className="-translate-y-2 flex-wrap gap-2 *:basis-1/4 *:justify-center w-full"
									/>
								}
							/>
						</PieChart>
					</ChartContainer>
				)}
			</CardContent>
		</Card>
	);
}
