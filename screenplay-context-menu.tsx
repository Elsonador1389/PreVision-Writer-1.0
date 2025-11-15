import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
} from "@/components/ui/context-menu";
import { ScreenplayElementType, ELEMENT_TYPE_LABELS } from "@/lib/screenplay-constants";

interface ScreenplayContextMenuProps {
  children: React.ReactNode;
  onSelectType: (type: ScreenplayElementType) => void;
}

export function ScreenplayContextMenu({ children, onSelectType }: ScreenplayContextMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56" data-testid="context-menu-screenplay">
        <ContextMenuItem 
          onClick={() => onSelectType(ScreenplayElementType.SCENE_HEADING)}
          data-testid="menu-item-scene-heading"
        >
          {ELEMENT_TYPE_LABELS[ScreenplayElementType.SCENE_HEADING]}
        </ContextMenuItem>
        <ContextMenuItem 
          onClick={() => onSelectType(ScreenplayElementType.ACTION)}
          data-testid="menu-item-action"
        >
          {ELEMENT_TYPE_LABELS[ScreenplayElementType.ACTION]}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem 
          onClick={() => onSelectType(ScreenplayElementType.CHARACTER)}
          data-testid="menu-item-character"
        >
          {ELEMENT_TYPE_LABELS[ScreenplayElementType.CHARACTER]}
        </ContextMenuItem>
        <ContextMenuItem 
          onClick={() => onSelectType(ScreenplayElementType.DIALOGUE)}
          data-testid="menu-item-dialogue"
        >
          {ELEMENT_TYPE_LABELS[ScreenplayElementType.DIALOGUE]}
        </ContextMenuItem>
        <ContextMenuItem 
          onClick={() => onSelectType(ScreenplayElementType.PARENTHETICAL)}
          data-testid="menu-item-parenthetical"
        >
          {ELEMENT_TYPE_LABELS[ScreenplayElementType.PARENTHETICAL]}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem 
          onClick={() => onSelectType(ScreenplayElementType.TRANSITION)}
          data-testid="menu-item-transition"
        >
          {ELEMENT_TYPE_LABELS[ScreenplayElementType.TRANSITION]}
        </ContextMenuItem>
        <ContextMenuItem 
          onClick={() => onSelectType(ScreenplayElementType.SHOT)}
          data-testid="menu-item-shot"
        >
          {ELEMENT_TYPE_LABELS[ScreenplayElementType.SHOT]}
        </ContextMenuItem>
        <ContextMenuItem 
          onClick={() => onSelectType(ScreenplayElementType.DUAL_DIALOGUE)}
          data-testid="menu-item-dual-dialogue"
        >
          {ELEMENT_TYPE_LABELS[ScreenplayElementType.DUAL_DIALOGUE]}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
