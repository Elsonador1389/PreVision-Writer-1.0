import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { 
  FileText, 
  MessageSquare, 
  User, 
  Film, 
  Move, 
  Sparkles 
} from "lucide-react";
import type { ScreenplayElementType } from "@shared/schema";

interface EditorContextMenuProps {
  children: React.ReactNode;
  onAddElement: (type: ScreenplayElementType) => void;
  onAIGenerate: (type: 'scene' | 'dialogue' | 'action') => void;
}

export function EditorContextMenu({ 
  children, 
  onAddElement,
  onAIGenerate 
}: EditorContextMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuItem
          onClick={() => onAddElement('scene_heading')}
          data-testid="menu-add-scene-heading"
        >
          <Film className="mr-2 h-4 w-4" />
          <div className="flex flex-col">
            <span>Scene Heading</span>
            <span className="text-xs text-muted-foreground">INT./EXT. LOCATION - TIME</span>
          </div>
        </ContextMenuItem>
        
        <ContextMenuItem
          onClick={() => onAddElement('action')}
          data-testid="menu-add-action"
        >
          <FileText className="mr-2 h-4 w-4" />
          <div className="flex flex-col">
            <span>Action / Description</span>
            <span className="text-xs text-muted-foreground">Action description, left aligned</span>
          </div>
        </ContextMenuItem>

        <ContextMenuItem
          onClick={() => onAddElement('character')}
          data-testid="menu-add-character"
        >
          <User className="mr-2 h-4 w-4" />
          <div className="flex flex-col">
            <span>Character Name</span>
            <span className="text-xs text-muted-foreground">Centered, ALL CAPS</span>
          </div>
        </ContextMenuItem>

        <ContextMenuItem
          onClick={() => onAddElement('dialogue')}
          data-testid="menu-add-dialogue"
        >
          <MessageSquare className="mr-2 h-4 w-4" />
          <div className="flex flex-col">
            <span>Dialogue</span>
            <span className="text-xs text-muted-foreground">Centered below name</span>
          </div>
        </ContextMenuItem>

        <ContextMenuItem
          onClick={() => onAddElement('parenthetical')}
          data-testid="menu-add-parenthetical"
        >
          <span className="mr-2 text-muted-foreground">()</span>
          <div className="flex flex-col">
            <span>Parenthetical</span>
            <span className="text-xs text-muted-foreground">(whispering) tone/emotion</span>
          </div>
        </ContextMenuItem>

        <ContextMenuItem
          onClick={() => onAddElement('transition')}
          data-testid="menu-add-transition"
        >
          <Move className="mr-2 h-4 w-4" />
          <div className="flex flex-col">
            <span>Transition</span>
            <span className="text-xs text-muted-foreground">CUT TO:, right aligned</span>
          </div>
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <Sparkles className="mr-2 h-4 w-4 text-primary" />
            <span>AI Generate</span>
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-48">
            <ContextMenuItem
              onClick={() => onAIGenerate('scene')}
              data-testid="menu-ai-scene"
            >
              <Film className="mr-2 h-4 w-4" />
              Generate Scene
            </ContextMenuItem>
            <ContextMenuItem
              onClick={() => onAIGenerate('dialogue')}
              data-testid="menu-ai-dialogue"
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              Generate Dialogue
            </ContextMenuItem>
            <ContextMenuItem
              onClick={() => onAIGenerate('action')}
              data-testid="menu-ai-action"
            >
              <FileText className="mr-2 h-4 w-4" />
              Generate Action
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
}
