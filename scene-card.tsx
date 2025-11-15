import { GripVertical, MoreVertical } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, useReducedMotion } from "framer-motion";
import type { Scene } from "@shared/schema";

interface SceneCardProps {
  scene: Scene;
  isActive?: boolean;
  onClick?: () => void;
}

export function SceneCard({ scene, isActive, onClick }: SceneCardProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.3, ease: "easeOut" }}
      whileHover={shouldReduceMotion ? {} : { y: -4 }}
    >
      <Card
        className={`p-3 cursor-pointer hover-elevate active-elevate-2 transition-all duration-200 ${
          isActive 
            ? "border-primary bg-primary/5 shadow-lg shadow-primary/10" 
            : "border-border/50"
        }`}
        onClick={onClick}
        data-testid={`card-scene-${scene.id}`}
      >
      <div className="flex items-start gap-3">
        <button
          className="mt-1 cursor-grab hover-elevate p-1.5 rounded-md transition-colors"
          data-testid={`button-drag-scene-${scene.id}`}
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="font-bold text-xs text-primary">{scene.number}</span>
              </div>
              <span className="font-semibold text-sm">Scene {scene.number}</span>
            </div>
            <Badge variant="secondary" className="text-xs font-mono">
              {scene.pageLength}pg
            </Badge>
          </div>
          <p className="text-sm text-foreground line-clamp-2 leading-relaxed">
            {scene.heading}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 -mt-1 -mr-1 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            console.log("Scene options clicked", scene.id);
          }}
          data-testid={`button-scene-options-${scene.id}`}
        >
          <MoreVertical className="h-4 w-4" />
        </Button>
      </div>
      </Card>
    </motion.div>
  );
}
