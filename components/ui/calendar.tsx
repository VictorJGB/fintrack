"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";
import { DayPicker } from "react-day-picker";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigationButton = cn(
	buttonVariants({ variant: "outline" }),
	"size-7 bg-transparent p-0 opacity-50 hover:opacity-100 aria-disabled:opacity-25",
);

function Calendar({
	className,
	classNames,
	showOutsideDays = true,
	...props
}: React.ComponentProps<typeof DayPicker>) {
	return (
		<DayPicker
			showOutsideDays={showOutsideDays}
			className={cn("relative p-3", className)}
			classNames={{
				months: "flex flex-col sm:flex-row gap-2",
				month: "flex flex-col gap-4",
				month_caption: "flex justify-center pt-1 items-center w-full",
				caption_label: "text-sm font-medium",
				nav: "absolute inset-x-3 top-3 flex items-center justify-between",
				button_previous: navigationButton,
				button_next: navigationButton,
				month_grid: "w-full border-collapse",
				weekdays: "flex",
				weekday:
					"text-muted-foreground rounded-md w-8 font-normal text-[0.8rem]",
				week: "flex w-full mt-2",
				day: "relative size-8 text-center text-sm focus-within:z-20",
				day_button: cn(
					buttonVariants({ variant: "ghost" }),
					"size-8 p-0 font-normal",
				),
				selected: "[&>button]:bg-primary [&>button]:text-primary-foreground",
				today: "rounded-md bg-accent text-accent-foreground",
				outside: "text-muted-foreground",
				disabled: "text-muted-foreground opacity-50",
				range_start: "rounded-l-md bg-accent",
				range_end: "rounded-r-md bg-accent",
				range_middle:
					"bg-accent [&>button]:rounded-none [&>button]:bg-accent [&>button]:text-accent-foreground",
				hidden: "invisible",
				...classNames,
			}}
			components={{
				Chevron: ({ className, orientation }) =>
					orientation === "left" ? (
						<ChevronLeft aria-hidden className={cn("size-4", className)} />
					) : (
						<ChevronRight aria-hidden className={cn("size-4", className)} />
					),
			}}
			{...props}
		/>
	);
}

export { Calendar };
