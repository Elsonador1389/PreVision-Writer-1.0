import { ScreenplayBlock } from "@/lib/screenplay-block";
import { getElementStyles } from "@/lib/screenplay-formatting";
import { ScreenplayElementType } from "@/lib/screenplay-constants";

interface ScreenplayBlockRendererProps {
  block: ScreenplayBlock;
  isActive: boolean;
  onContentChange: (blockId: string, content: string) => void;
  onKeyDown: (blockId: string, e: React.KeyboardEvent) => void;
  onFocus: (blockId: string) => void;
}

export function ScreenplayBlockRenderer({
  block,
  isActive,
  onContentChange,
  onKeyDown,
  onFocus,
}: ScreenplayBlockRendererProps) {
  const styles = getElementStyles(block.type);
  
  // Handle content changes
  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const content = e.currentTarget.textContent || '';
    onContentChange(block.id, content);
  };

  // Apply text transformation (uppercase for certain types)
  const getDisplayContent = () => {
    if (styles.textTransform === 'uppercase') {
      return block.content.toUpperCase();
    }
    return block.content;
  };

  return (
    <div
      contentEditable
      suppressContentEditableWarning
      data-block-id={block.id}
      data-block-type={block.type}
      data-testid={`screenplay-block-${block.type.toLowerCase()}`}
      onInput={handleInput}
      onKeyDown={(e) => onKeyDown(block.id, e)}
      onFocus={() => onFocus(block.id)}
      className={`screenplay-block outline-none min-h-[1em] ${isActive ? 'ring-2 ring-blue-500' : ''}`}
      style={{
        marginLeft: styles.marginLeft,
        maxWidth: styles.maxWidth,
        textAlign: styles.textAlign,
        fontWeight: styles.fontWeight,
        marginBottom: '1em',
        whiteSpace: 'pre-wrap',
        wordWrap: 'break-word',
      }}
    >
      {getDisplayContent()}
    </div>
  );
}

// Dual Dialogue renderer - renders two blocks side by side
interface DualDialogueRendererProps {
  leftBlocks: ScreenplayBlock[];
  rightBlocks: ScreenplayBlock[];
  activeBlockId: string | null;
  onContentChange: (blockId: string, content: string) => void;
  onKeyDown: (blockId: string, e: React.KeyboardEvent) => void;
  onFocus: (blockId: string) => void;
}

export function DualDialogueRenderer({
  leftBlocks,
  rightBlocks,
  activeBlockId,
  onContentChange,
  onKeyDown,
  onFocus,
}: DualDialogueRendererProps) {
  return (
    <div className="flex gap-4 mb-4">
      {/* Left column */}
      <div className="flex-1">
        {leftBlocks.map((block) => (
          <ScreenplayBlockRenderer
            key={block.id}
            block={block}
            isActive={block.id === activeBlockId}
            onContentChange={onContentChange}
            onKeyDown={onKeyDown}
            onFocus={onFocus}
          />
        ))}
      </div>
      
      {/* Right column */}
      <div className="flex-1">
        {rightBlocks.map((block) => (
          <ScreenplayBlockRenderer
            key={block.id}
            block={block}
            isActive={block.id === activeBlockId}
            onContentChange={onContentChange}
            onKeyDown={onKeyDown}
            onFocus={onFocus}
          />
        ))}
      </div>
    </div>
  );
}
