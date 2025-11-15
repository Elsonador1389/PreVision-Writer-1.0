import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus, Film } from "lucide-react";

export function SceneListSkeleton() {
  return (
    <div className="p-1">
      <div className="flex items-center justify-between p-2 mb-2">
        <div className="flex items-center gap-2">
          <Film className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">Loading...</span>
        </div>
        <Button size="sm" variant="ghost" disabled data-testid="button-add-scene">
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="space-y-2">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-3 border-border/50">
            <div className="flex items-start gap-3">
              <Skeleton className="h-5 w-5 rounded flex-shrink-0" />
              <div className="flex-1 space-y-2 min-w-0">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <div className="flex items-center gap-2 mt-2">
                  <Skeleton className="h-3 w-12" />
                  <Skeleton className="h-3 w-12" />
                </div>
              </div>
              <Skeleton className="h-8 w-8 rounded flex-shrink-0" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
