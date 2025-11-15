import { useRef, useEffect, KeyboardEvent, useCallback } from "react";
import type { ScreenplayElement, ScreenplayElementType } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { useScreenplay } from "@/lib/screenplay-context";

const ELEMENT_LABELS: Record<ScreenplayElementType, string> = {
  scene_heading: "Scene Heading",
  action: "Action",
  character: "Character",
  dialogue: "Dialogue",
  parenthetical: "Parenthetical",
  transition: "Transition",
  shot: "Shot",
};

interface InlineElementEditorProps {
  element: ScreenplayElement;
  style: React.CSSProperties;
  onUpdate: (id: string, content: string, newType?: ScreenplayElementType) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  isFocused?: boolean;
  // Fade In style editing events
  onEnter?: (elementId: string) => void;
  onBackspaceOnEmpty?: (elementId: string) => void;
  onTab?: (elementId: string) => void;
}

export function InlineElementEditor({
  element,
  style,
  onUpdate,
  onFocus,
  onBlur,
  isFocused = false,
  onEnter,
  onBackspaceOnEmpty,
  onTab,
}: InlineElementEditorProps) {
  const editRef = useRef<HTMLDivElement>(null);
  const { registerElementRef, setCursorPosition, updateType } = useScreenplay();

  // Focus contentEditable when this element gets focused
  useEffect(() => {
    if (isFocused && editRef.current && document.activeElement !== editRef.current) {
      editRef.current.focus();
    }
  }, [isFocused]);

  // Caret setter function for context
  const setCaretPosition = useCallback((offset: number) => {
    if (!editRef.current) return;
    
    const range = document.createRange();
    const selection = window.getSelection();
    
    try {
      const textNode = editRef.current.firstChild;
      if (textNode && textNode.nodeType === Node.TEXT_NODE) {
        // Text node exists - set caret at offset
        const clampedOffset = Math.min(offset, textNode.textContent?.length || 0);
        range.setStart(textNode, clampedOffset);
        range.collapse(true);
      } else {
        // No text node or empty - select element contents and collapse
        range.selectNodeContents(editRef.current);
        range.collapse(false);
      }
      
      selection?.removeAllRanges();
      selection?.addRange(range);
    } catch (error) {
      console.warn('Failed to set caret position:', error);
    }
  }, []);

  // Register this element's DOM ref + caret setter with screenplay-context
  useEffect(() => {
    if (editRef.current) {
      registerElementRef(element.id, { element: editRef.current, setCaretPosition });
    }
    return () => {
      registerElementRef(element.id, null);
    };
  }, [element.id, registerElementRef, setCaretPosition]);

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const newContent = e.currentTarget.textContent || '';
    // NO auto-detection - keep current type
    onUpdate(element.id, newContent);
    
    // Update cursor position in context after input
    const caretOffset = getCaretPosition();
    setCursorPosition({ elementId: element.id, caretOffset });
  };

  const handleSelectionChange = useCallback(() => {
    if (isFocused && editRef.current && document.activeElement === editRef.current) {
      const caretOffset = getCaretPosition();
      setCursorPosition({ elementId: element.id, caretOffset });
    }
  }, [isFocused, element.id, setCursorPosition]);

  // Track selection changes to keep cursor position in sync
  useEffect(() => {
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, [handleSelectionChange]);

  const getCaretPosition = (): number => {
    if (!editRef.current) return 0;
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return 0;
    
    const range = selection.getRangeAt(0);
    const preCaretRange = range.cloneRange();
    preCaretRange.selectNodeContents(editRef.current);
    preCaretRange.setEnd(range.endContainer, range.endOffset);
    return preCaretRange.toString().length;
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // Fade In: Create blank element of SAME type as current
      onEnter?.(element.id);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Fade In: Cycle element type (Action → Character → Dialogue → Action)
      onTab?.(element.id);
    } else if (e.key === 'Backspace') {
      const content = editRef.current?.textContent || '';
      
      if (content.length === 0) {
        // ONLY on empty element - delete it and move to previous
        e.preventDefault();
        onBackspaceOnEmpty?.(element.id);
      }
      // Otherwise: allow native Backspace (browser handles text deletion naturally)
    }
    // All other keys: allow native behavior
  };

  // Sync content from state while preserving selection
  useEffect(() => {
    if (!editRef.current) return;
    
    const currentText = editRef.current.textContent || '';
    if (currentText === element.content) return; // Already in sync
    
    // Save current selection if element is focused
    let savedCaretOffset = 0;
    const isFocusedNow = document.activeElement === editRef.current;
    if (isFocusedNow) {
      savedCaretOffset = getCaretPosition();
    }
    
    // Update DOM content
    editRef.current.textContent = element.content;
    
    // Restore caret position if element was focused
    if (isFocusedNow) {
      setCaretPosition(Math.min(savedCaretOffset, element.content.length));
    }
  }, [element.content, setCaretPosition]);

  return (
    <div
      style={style}
      className="relative group cursor-text"
      data-testid={`element-${element.id}`}
    >
      <div
        ref={editRef}
        contentEditable
        suppressContentEditableWarning
        className="outline-none focus:bg-primary/5 rounded px-2 -mx-2 transition-colors"
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onClick={() => {
          // CRITICAL: Explicitly focus on click (fixes "must hold mouse down" bug)
          if (editRef.current && document.activeElement !== editRef.current) {
            editRef.current.focus();
          }
        }}
        onFocus={() => {
          onFocus?.();
          // Initialize cursor position when element receives focus
          const caretOffset = getCaretPosition();
          setCursorPosition({ elementId: element.id, caretOffset });
        }}
        onBlur={onBlur}
        data-testid={`edit-${element.id}`}
      />
    </div>
  );
}
