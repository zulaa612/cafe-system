import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { getCurrentWeekStart, weekLabel } from "@/app/admin/activity/week-utils";

type Props = {
    week: string;
    onChange: (offset: number) => void;
    onRefresh: () => void;
};

export function WeekNavigation({
    week,
    onChange,
    onRefresh,
}: Props) {
    return (
        <div className="relative z-10 w-full rounded-2xl border backdrop-blur-md md:p-10 border-white/40 p-5 shadow-2xl">
            <button onClick={() => onChange(-1)}>
                <ChevronLeft />
            </button>

            <p className="font-semibold">{weekLabel(week)}</p>

            <div className="flex gap-3">
                <button
                    onClick={() => onChange(1)}
                    disabled={week >= getCurrentWeekStart()}
                    className="disabled:opacity-40"
                >
                    <ChevronRight />
                </button>

                <button onClick={onRefresh}>
                    <RefreshCw />
                </button>
            </div>
        </div>
    );
}