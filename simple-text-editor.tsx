import { useState, useEffect, useRef } from "react";
import { useProject } from "@/lib/project-context";
import { ScreenplayContextMenu } from "@/components/screenplay-context-menu";
import { 
  ScreenplayElementType, 
  LineMetadata, 
  SCREENPLAY_INDENTS,
  NEXT_ELEMENT_RULES 
} from "@/lib/screenplay-constants";

export function SimpleTextEditor() {
  const [text, setText] = useState("");
  const { currentProject } = useProject();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const metadataRef = useRef<Map<number, LineMetadata>>(new Map());

  // Load saved text and metadata from localStorage
  useEffect(() => {
    const projectId = currentProject?.id || 'default';
    const saved = localStorage.getItem(`simple-text-${projectId}`);
    const savedMetadata = localStorage.getItem(`simple-text-metadata-${projectId}`);
    
    if (saved) {
      setText(saved);
    }
    
    if (savedMetadata) {
      try {
        const parsed = JSON.parse(savedMetadata);
        metadataRef.current = new Map(parsed);
      } catch (e) {
        console.error("Failed to parse metadata:", e);
      }
    }
  }, [currentProject]);

  // Auto-save text and metadata
  useEffect(() => {
    const projectId = currentProject?.id || 'default';
    const timeoutId = setTimeout(() => {
      localStorage.setItem(`simple-text-${projectId}`, text);
      localStorage.setItem(`simple-text-metadata-${projectId}`, 
        JSON.stringify(Array.from(metadataRef.current.entries()))
      );
    }, 1000);
    
    return () => clearTimeout(timeoutId);
  }, [text, currentProject]);

  // Auto-focus textarea on mount
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  // Get current line number from cursor position
  const getCurrentLineNumber = (): number => {
    if (!textareaRef.current) return 0;
    
    const cursorPos = textareaRef.current.selectionStart;
    const textBeforeCursor = text.substring(0, cursorPos);
    const lineNumber = textBeforeCursor.split('\n').length - 1;
    
    return lineNumber;
  };

  // Get current line text
  const getCurrentLine = (): { lineText: string; lineStart: number; lineEnd: number } => {
    if (!textareaRef.current) return { lineText: "", lineStart: 0, lineEnd: 0 };
    
    const cursorPos = textareaRef.current.selectionStart;
    const lines = text.split('\n');
    
    let charCount = 0;
    let lineNumber = 0;
    
    for (let i = 0; i < lines.length; i++) {
      const lineLength = lines[i].length;
      if (cursorPos <= charCount + lineLength) {
        lineNumber = i;
        break;
      }
      charCount += lineLength + 1; // +1 for newline
    }
    
    const lineStart = charCount;
    const lineEnd = charCount + lines[lineNumber].length;
    const lineText = lines[lineNumber];
    
    return { lineText, lineStart, lineEnd };
  };

  // Handle screenplay element type selection from context menu
  const handleSelectType = (type: ScreenplayElementType) => {
    if (!textareaRef.current) return;
    
    const lineNumber = getCurrentLineNumber();
    const { lineText, lineStart, lineEnd } = getCurrentLine();
    
    // Remove existing indentation (trim leading spaces)
    const trimmedText = lineText.trimStart();
    
    // Calculate new indent
    const indent = SCREENPLAY_INDENTS[type];
    const indentedText = ' '.repeat(indent) + trimmedText;
    
    // Replace current line with indented version
    const newText = text.substring(0, lineStart) + indentedText + text.substring(lineEnd);
    setText(newText);
    
    // Update metadata
    const metadata: LineMetadata = {
      type,
      lineNumber,
      pendingNextType: NEXT_ELEMENT_RULES[type],
    };
    metadataRef.current.set(lineNumber, metadata);
    
    // Restore cursor position (at end of indented text)
    setTimeout(() => {
      if (textareaRef.current) {
        const newCursorPos = lineStart + indentedText.length;
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
        textareaRef.current.focus();
      }
    }, 0);
  };

  // Handle Enter key press
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      const lineNumber = getCurrentLineNumber();
      const currentLineMeta = metadataRef.current.get(lineNumber);
      
      if (currentLineMeta?.pendingNextType) {
        // After Enter is processed, we need to apply the next type
        setTimeout(() => {
          const nextLineNumber = lineNumber + 1;
          const nextType = currentLineMeta.pendingNextType!;
          
          // Get the new line that was just created
          const { lineText, lineStart, lineEnd } = getCurrentLine();
          
          // Apply indent for next type
          const indent = SCREENPLAY_INDENTS[nextType];
          const indentedText = ' '.repeat(indent) + lineText.trimStart();
          
          // Replace the line
          const newText = text.substring(0, lineStart) + indentedText + text.substring(lineEnd);
          setText(newText);
          
          // Update metadata for new line
          const newMetadata: LineMetadata = {
            type: nextType,
            lineNumber: nextLineNumber,
            pendingNextType: NEXT_ELEMENT_RULES[nextType],
          };
          metadataRef.current.set(nextLineNumber, newMetadata);
          
          // Restore cursor position
          if (textareaRef.current) {
            const newCursorPos = lineStart + indent;
            textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
          }
        }, 0);
      }
    }
  };

  // Get line type for styling
  const getLineType = (lineNumber: number): ScreenplayElementType => {
    return metadataRef.current.get(lineNumber)?.type || ScreenplayElementType.ACTION;
  };

  // Get CSS class for line type
  const getLineClass = (lineNumber: number): string => {
    const type = getLineType(lineNumber);
    
    switch (type) {
      case ScreenplayElementType.SCENE_HEADING:
        return 'font-bold uppercase';
      case ScreenplayElementType.CHARACTER:
        return 'font-semibold uppercase';
      case ScreenplayElementType.TRANSITION:
        return 'font-semibold uppercase';
      default:
        return '';
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-background">
      {/* Simple header */}
      <div className="px-6 py-3 border-b">
        <h2 className="text-lg font-semibold">
          {currentProject?.title || "Screenplay Editor"}
        </h2>
        <p className="text-sm text-muted-foreground">
          Right-click to format screenplay elements • Enter auto-advances to next element
        </p>
      </div>

      {/* Screenplay editor with context menu */}
      <ScreenplayContextMenu onSelectType={handleSelectType}>
        <div className="relative flex-1 w-full">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 w-full h-full px-6 py-4 bg-background text-foreground font-mono resize-none outline-none"
            style={{
              fontFamily: "'Courier Prime', monospace",
              fontSize: "12pt",
              lineHeight: "1.5",
              tabSize: 2,
            }}
            placeholder="Start writing your screenplay...

Right-click to format:
  • Scene Heading (INT./EXT.)
  • Character
  • Dialogue
  • Parenthetical
  • Transition
  • Shot
  • Dual Dialogue

Example:
INT. COFFEE SHOP - DAY

John enters, nervous.

                    JOHN
          I need to tell you something."
            spellCheck={false}
            data-testid="simple-text-editor"
          />
        </div>
      </ScreenplayContextMenu>
    </div>
  );
}
