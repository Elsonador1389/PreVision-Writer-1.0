import { useState, useEffect, useRef, useCallback } from "react";
import { useProject } from "@/lib/project-context";
import { ScreenplayContextMenu } from "@/components/screenplay-context-menu";
import { ScreenplayBlock, createBlock } from "@/lib/screenplay-block";
import { 
  ScreenplayElementType, 
  NEXT_ELEMENT_RULES 
} from "@/lib/screenplay-constants";
import { getElementStyles } from "@/lib/screenplay-formatting";

export function ProfessionalScreenplayEditor() {
  const [blocks, setBlocks] = useState<ScreenplayBlock[]>([]);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const { currentProject } = useProject();
  const editorRef = useRef<HTMLDivElement>(null);

  // Initialize with one empty Action block
  useEffect(() => {
    const projectId = currentProject?.id || 'default';
    const savedBlocks = localStorage.getItem(`screenplay-blocks-${projectId}`);
    
    if (savedBlocks) {
      try {
        const parsed = JSON.parse(savedBlocks);
        setBlocks(parsed);
      } catch (e) {
        console.error("Failed to parse blocks:", e);
        setBlocks([createBlock(ScreenplayElementType.ACTION, '')]);
      }
    } else {
      setBlocks([createBlock(ScreenplayElementType.ACTION, '')]);
    }
  }, [currentProject]);

  // Auto-save blocks
  useEffect(() => {
    if (blocks.length === 0) return;
    
    const projectId = currentProject?.id || 'default';
    const timeoutId = setTimeout(() => {
      localStorage.setItem(`screenplay-blocks-${projectId}`, JSON.stringify(blocks));
    }, 1000);
    
    return () => clearTimeout(timeoutId);
  }, [blocks, currentProject]);

  // Handle block content change
  const handleBlockChange = useCallback((blockId: string, content: string) => {
    setBlocks(prev => prev.map(block =>
      block.id === blockId ? { ...block, content } : block
    ));
  }, []);

  // Handle Enter key - create new block with next type
  const handleBlockKeyDown = useCallback((blockId: string, e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      const currentBlockIndex = blocks.findIndex(b => b.id === blockId);
      if (currentBlockIndex === -1) return;
      
      const currentBlock = blocks[currentBlockIndex];
      const nextType = NEXT_ELEMENT_RULES[currentBlock.type];
      
      // Create new block after current one
      const newBlock = createBlock(nextType, '');
      const newBlocks = [
        ...blocks.slice(0, currentBlockIndex + 1),
        newBlock,
        ...blocks.slice(currentBlockIndex + 1),
      ];
      
      setBlocks(newBlocks);
      
      // Focus new block after render
      setTimeout(() => {
        const newBlockEl = document.querySelector(`[data-block-id="${newBlock.id}"]`) as HTMLElement;
        if (newBlockEl) {
          newBlockEl.focus();
          setActiveBlockId(newBlock.id);
        }
      }, 0);
    }
    
    // Backspace - native behavior (no special handling)
  }, [blocks]);

  // Handle block focus
  const handleBlockFocus = useCallback((blockId: string) => {
    setActiveBlockId(blockId);
  }, []);

  // Handle type change from context menu
  const handleSelectType = useCallback((type: ScreenplayElementType) => {
    if (!activeBlockId) return;
    
    setBlocks(prev => prev.map(block =>
      block.id === activeBlockId ? { ...block, type } : block
    ));
    
    // Refocus the block
    setTimeout(() => {
      const blockEl = document.querySelector(`[data-block-id="${activeBlockId}"]`) as HTMLElement;
      if (blockEl) {
        blockEl.focus();
      }
    }, 0);
  }, [activeBlockId]);

  // Render a single block
  const renderBlock = (block: ScreenplayBlock, index: number) => {
    const styles = getElementStyles(block.type);
    const isActive = block.id === activeBlockId;
    const isEmpty = !block.content || block.content.trim() === '';
    
    return (
      <div
        key={block.id}
        contentEditable
        suppressContentEditableWarning
        data-block-id={block.id}
        data-block-type={block.type}
        data-testid={`screenplay-block-${block.type.toLowerCase()}`}
        onInput={(e) => {
          const content = e.currentTarget.textContent || '';
          handleBlockChange(block.id, content);
        }}
        onKeyDown={(e) => handleBlockKeyDown(block.id, e)}
        onFocus={() => handleBlockFocus(block.id)}
        className={`screenplay-block outline-none min-h-[1.5em] ${isActive ? 'bg-blue-50 dark:bg-blue-950/20' : ''}`}
        style={{
          marginLeft: styles.marginLeft,
          maxWidth: styles.maxWidth,
          textAlign: styles.textAlign,
          fontWeight: styles.fontWeight,
          textTransform: styles.textTransform,
          marginBottom: '1em',
          whiteSpace: 'pre-wrap',
          wordWrap: 'break-word',
          padding: '2px 4px',
          borderRadius: '2px',
        }}
        data-placeholder={isEmpty && index === 0 ? "Start writing your screenplay... (Right-click for formatting options)" : ""}
      >
        {block.content}
      </div>
    );
  };

  return (
    <div className="h-full w-full flex flex-col bg-background">
      {/* Header with toolbar */}
      <div className="px-6 py-3 border-b flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">
            {currentProject?.title || "Screenplay Editor"}
          </h2>
          <p className="text-sm text-muted-foreground">
            Right-click to format • Enter advances to next element
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {blocks.length} blocks
          </span>
        </div>
      </div>

      {/* Screenplay editor */}
      <ScreenplayContextMenu onSelectType={handleSelectType}>
        <div 
          ref={editorRef}
          className="flex-1 w-full overflow-auto px-6 py-4 bg-background"
          style={{
            fontFamily: "'Courier Prime', monospace",
            fontSize: '12pt',
            lineHeight: '1.2',
          }}
        >
          {blocks.map((block, index) => renderBlock(block, index))}
        </div>
      </ScreenplayContextMenu>
    </div>
  );
}
