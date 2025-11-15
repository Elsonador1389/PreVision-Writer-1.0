import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface Scene {
  id: string;
  number: number;
  heading: string;
  isActive?: boolean;
}

interface SceneQuickJumpProps {
  scenes?: Scene[];
  activeSceneId?: string;
  onSceneClick?: (sceneId: string) => void;
}

export function SceneQuickJump({
  scenes,
  activeSceneId,
  onSceneClick,
}: SceneQuickJumpProps) {
  // Mock scenes for development
  const mockScenes: Scene[] = scenes || [
    { id: "1", number: 1, heading: "INT. COFFEE SHOP - DAY" },
    { id: "2", number: 2, heading: "EXT. CITY STREET - NIGHT" },
    { id: "3", number: 3, heading: "INT. APARTMENT - MORNING" },
    { id: "4", number: 4, heading: "EXT. PARK - DAY" },
    { id: "5", number: 5, heading: "INT. OFFICE - AFTERNOON" },
  ];

  const handlePrevious = () => {
    if (!activeSceneId) return;
    const currentIndex = mockScenes.findIndex(s => s.id === activeSceneId);
    if (currentIndex > 0) {
      onSceneClick?.(mockScenes[currentIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (!activeSceneId) return;
    const currentIndex = mockScenes.findIndex(s => s.id === activeSceneId);
    if (currentIndex < mockScenes.length - 1) {
      onSceneClick?.(mockScenes[currentIndex + 1].id);
    }
  };

  return (
    <div className="flex items-center gap-2 px-4 py-2 border-b bg-gradient-to-r from-card/40 via-card/30 to-card/40 backdrop-blur shadow-sm">
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 shrink-0 shadow-sm"
        onClick={handlePrevious}
        data-testid="button-scene-previous"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <div className="flex gap-2 flex-1 items-center justify-center overflow-x-auto overflow-y-hidden max-w-full">
        <div className="flex gap-2 items-center">
          {mockScenes.map((scene) => (
            <Badge
              key={scene.id}
              variant={activeSceneId === scene.id ? "default" : "outline"}
              className="cursor-pointer hover-elevate whitespace-nowrap transition-all shadow-sm hover:shadow-md"
              onClick={() => onSceneClick?.(scene.id)}
              data-testid={`scene-badge-${scene.id}`}
            >
              {scene.number}. {scene.heading.substring(0, 20)}
              {scene.heading.length > 20 ? '...' : ''}
            </Badge>
          ))}
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 shrink-0 shadow-sm"
        onClick={handleNext}
        data-testid="button-scene-next"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
