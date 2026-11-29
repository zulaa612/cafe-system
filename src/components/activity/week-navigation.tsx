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
        <div className="flex items-center justify-between rounded-2xl bg-white p-4">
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