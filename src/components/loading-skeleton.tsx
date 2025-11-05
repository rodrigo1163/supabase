import { Card, CardContent } from "./ui/card";
import { Skeleton } from "./ui/skeleton";

export function LoadingSkeleton() {
    return <div className="space-y-6">
        <Card>
            <CardContent>
                <Skeleton className="h-10 w-full rounded-xl" />
            </CardContent>
        </Card>
        <Card>
            <CardContent>
                <Skeleton className="h-10 w-full rounded-xl" />
            </CardContent>
        </Card>
        <Card>
            <CardContent>
                <Skeleton className="h-10 w-full rounded-xl" />
            </CardContent>
        </Card>
    </div>
}