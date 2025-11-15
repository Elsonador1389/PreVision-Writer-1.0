import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Film, 
  Plus, 
  GripVertical, 
  MoreVertical,
  Trash2,
  Edit,
  Copy
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SceneListSkeleton } from "./scene-list-skeleton";
import { useScenes } from "@/lib/scene-context";
import type { Scene } from "@shared/schema";

interface SceneManagerProps {
  onSceneClick?: (sceneId: string) => void;
  onSceneDelete?: (sceneId: string) => void;
  onSceneAdd?: () => void;
  onSceneReorder?: (fromIndex: number, toIndex: number) => void;
}

export function SceneManager({ 
  onSceneClick,
  onSceneDelete,
  onSceneAdd,
  onSceneReorder,
}: SceneManagerProps) {
  const [draggedScene, setDraggedScene] = useState<number | null>(null);
  const { scenes, isLoading, reorderScenes } = useScenes();
  
  if (isLoading) {
    return <SceneListSkeleton />;
  }

  const handleDragStart = (index: number) => {
    setDraggedScene(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedScene !== null && draggedScene !== index) {
      // Visual feedback could be added here
    }
  };

  const handleDrop = async (index: number) => {
    if (draggedScene !== null && draggedScene !== index) {
      const reorderedScenes = [...scenes];
      const [movedScene] = reorderedScenes.splice(draggedScene, 1);
      reorderedScenes.splice(index, 0, movedScene);
      
      await reorderScenes(reorderedScenes.map(s => s.id));
      
      if (onSceneReorder) {
        onSceneReorder(draggedScene, index);
      }
    }
    setDraggedScene(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Film className="h-4 w-4 text-primary" />
          <h3 className="font-semibold text-sm">Scenes</h3>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="h-7 px-2"
          onClick={onSceneAdd}
          data-testid="button-add-scene"
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>

      {scenes.length === 0 ? (
        <div className="text-center py-8">
          <div className="inline-flex p-4 rounded-full bg-muted/50 mb-3">
            <Film className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground mb-2">No scenes yet</p>
          <p className="text-xs text-muted-foreground">
            Click the + button to add your first scene
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {scenes.map((scene, index) => (
            <Card
              key={scene.id}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={() => handleDrop(index)}
              className={`p-3 cursor-pointer hover-elevate transition-all ${
                draggedScene === index ? 'opacity-50' : ''
              }`}
              onClick={() => onSceneClick?.(scene.id)}
              data-testid={`scene-card-${scene.id}`}
            >
              <div className="flex items-start gap-2">
                <div className="cursor-grab active:cursor-grabbing pt-1">
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="secondary" className="text-xs">
                      {scene.number}
                    </Badge>
                  </div>
                  
                  <p className="text-sm font-semibold truncate mb-1">
                    {scene.heading}
                  </p>
                  
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{scene.pageLength} {scene.pageLength === 1 ? 'page' : 'pages'}</span>
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={(e) => e.stopPropagation()}
                      data-testid={`scene-options-${scene.id}`}
                    >
                      <MoreVertical className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Edit className="h-3.5 w-3.5 mr-2" />
                      Edit Scene
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Copy className="h-3.5 w-3.5 mr-2" />
                      Duplicate Scene
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSceneDelete?.(scene.id);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-2" />
                      Delete Scene
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
