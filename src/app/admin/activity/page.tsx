import { Suspense } from "react";
import ActivityManager from "./activity-manager";

export default function ActivityPage() {
    return (
        <Suspense fallback={<p>Loading customer history...</p>}>
            <ActivityManager />
        </Suspense>
    );
}