import { createContext, useContext, useState, useCallback, useRef, useEffect, ReactNode } from "react";
import type { ScreenplayElement, TemplateFormat, ScreenplayElementType } from "@shared/schema";
import { standardFilm } from "./templates";

interface CursorPosition {
  elementId: string | null;
  caretOffset: number;
}

interface ScreenplayContextType {
  elements: ScreenplayElement[];
  setElements: (elements: ScreenplayElement[] | ((prev: ScreenplayElement[]) => ScreenplayElement[])) => void;
  activeFormat: TemplateFormat;
  setActiveFormat: (format: TemplateFormat) => void;
  history: ScreenplayElement[][];
  historyIndex: number;
  saveToHistory: (newElements: ScreenplayElement[]) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  focusElement: (index: number) => void;
  updateElement: (id: string, content: string, newType?: ScreenplayElementType) => void;
  focusedElementId: string | null;
  setFocusedElementId: (id: string | null) => void;
  cursorPosition: CursorPosition;
  setCursorPosition: (position: CursorPosition) => void;
  // Simplified helpers
  getElementIndex: (id: string) => number;
  insertElementAfter: (id: string, type?: ScreenplayElementType) => { success: boolean; newElementId: string };
  deleteElement: (id: string) => { success: boolean };
  updateType: (id: string, newType: ScreenplayElementType) => void;
  cycleElementType: (id: string) => { success: boolean; newType?: ScreenplayElementType };
  // Focus management helpers
  applyFocusAndCaret: (elementId: string, caretOffset: number) => void;
  registerElementRef: (id: string, ref: { element: HTMLDivElement; setCaretPosition: (offset: number) => void } | null) => void;
}

const ScreenplayContext = createContext<ScreenplayContextType | undefined>(undefined);

const AUTOSAVE_KEY = 'kbanimate_screenplay_autosave';

export function ScreenplayProvider({ children }: { children: ReactNode }) {
  const [elements, setElementsState] = useState<ScreenplayElement[]>(() => {
    try {
      const saved = localStorage.getItem(AUTOSAVE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        return data.elements || [];
      }
    } catch (error) {
      console.error('Failed to load autosave:', error);
    }
    return [
      { id: "1", type: "scene_heading", content: "FADE IN:" },
      { id: "2", type: "action", content: "Welcome to PreVision Writer. Your story begins here. Press Enter to start writing..." },
    ];
  });

  const [activeFormat, setActiveFormatState] = useState<TemplateFormat>(() => {
    try {
      const saved = localStorage.getItem(AUTOSAVE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        return data.activeFormat || standardFilm;
      }
    } catch (error) {
      console.error('Failed to load format:', error);
    }
    return standardFilm;
  });

  // Use ref to always get latest activeFormat in setElements
  const activeFormatRef = useRef(activeFormat);
  useEffect(() => {
    activeFormatRef.current = activeFormat;
  }, [activeFormat]);

  const [history, setHistory] = useState<ScreenplayElement[][]>([elements]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [focusedElementId, setFocusedElementId] = useState<string | null>(null);
  const [cursorPosition, setCursorPositionState] = useState<CursorPosition>({
    elementId: null,
    caretOffset: 0
  });

  // Track element refs with both DOM element and caret setter
  const elementRefs = useRef<Map<string, { element: HTMLDivElement; setCaretPosition: (offset: number) => void }>>(new Map());
  const historyIndexRef = useRef(historyIndex);
  
  // Keep ref in sync with state
  useEffect(() => {
    historyIndexRef.current = historyIndex;
  }, [historyIndex]);

  const setCursorPosition = useCallback((position: CursorPosition) => {
    setCursorPositionState(position);
  }, []);

  const registerElementRef = useCallback((id: string, ref: { element: HTMLDivElement; setCaretPosition: (offset: number) => void } | null) => {
    if (ref) {
      elementRefs.current.set(id, ref);
    } else {
      elementRefs.current.delete(id);
    }
  }, []);

  const applyFocusAndCaret = useCallback((elementId: string, caretOffset: number) => {
    // Use requestAnimationFrame to ensure DOM is ready
    requestAnimationFrame(() => {
      const ref = elementRefs.current.get(elementId);
      if (!ref) return;

      ref.element.focus();
      ref.setCaretPosition(caretOffset);
      
      // Sync cursorPosition state
      setCursorPosition({ elementId, caretOffset });
    });
  }, []);

  const setElements = useCallback((newElements: ScreenplayElement[] | ((prev: ScreenplayElement[]) => ScreenplayElement[])) => {
    setElementsState(prev => {
      const updated = typeof newElements === 'function' ? newElements(prev) : newElements;
      
      // Auto-save to localStorage (use ref to get latest activeFormat)
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({
          elements: updated,
          activeFormat: activeFormatRef.current,
          timestamp: new Date().toISOString()
        }));
      } catch (error) {
        console.error('Failed to autosave:', error);
      }
      
      return updated;
    });
  }, []);

  const setActiveFormat = useCallback((format: TemplateFormat) => {
    // Update ref immediately so setElements sees latest format
    activeFormatRef.current = format;
    setActiveFormatState(format);
    // Auto-save format to localStorage
    try {
      const saved = localStorage.getItem(AUTOSAVE_KEY);
      const data = saved ? JSON.parse(saved) : {};
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({
        ...data,
        activeFormat: format,
        timestamp: new Date().toISOString()
      }));
    } catch (error) {
      console.error('Failed to save format:', error);
    }
  }, []);

  // Ref-driven functional updater - no historyIndex in dependencies
  // Throttled history saving - prevents saving on every keystroke
  const saveToHistoryThrottled = useRef<NodeJS.Timeout | null>(null);
  
  const saveToHistory = useCallback((newElements: ScreenplayElement[]) => {
    // Clear existing throttle
    if (saveToHistoryThrottled.current) {
      clearTimeout(saveToHistoryThrottled.current);
    }
    
    // Throttle to 300ms
    saveToHistoryThrottled.current = setTimeout(() => {
      setHistory(prev => {
        const currentIndex = historyIndexRef.current;
        const base = prev.slice(0, currentIndex + 1);
        // Deep clone to ensure distinct snapshots
        const next = [...base, structuredClone(newElements)];
        const trimmed = next.length > 50 ? next.slice(next.length - 50) : next;
        const newIndex = trimmed.length - 1;
        historyIndexRef.current = newIndex;
        setHistoryIndex(newIndex);
        return trimmed;
      });
    }, 300);
  }, []);

  const undo = useCallback(() => {
    if (historyIndexRef.current > 0) {
      const newIndex = historyIndexRef.current - 1;
      historyIndexRef.current = newIndex;
      setHistoryIndex(newIndex);
      setElementsState(history[newIndex]);
    }
  }, [history]);

  const redo = useCallback(() => {
    if (historyIndexRef.current < history.length - 1) {
      const newIndex = historyIndexRef.current + 1;
      historyIndexRef.current = newIndex;
      setHistoryIndex(newIndex);
      setElementsState(history[newIndex]);
    }
  }, [history]);

  // Simple update: updates elements and history - NO automatic focus movement
  const updateElementsAtomically = useCallback((
    newElements: ScreenplayElement[],
    recordHistory = true
  ) => {
    setElements(newElements);
    if (recordHistory) {
      saveToHistory(newElements);
    }
  }, [setElements, saveToHistory]);

  const updateElement = useCallback((id: string, content: string, newType?: ScreenplayElementType) => {
    let hasChanges = false;
    const updatedElements = elements.map(el => {
      if (el.id === id) {
        const finalType = newType ?? el.type;
        if (el.content !== content || el.type !== finalType) {
          hasChanges = true;
          return { ...el, content, type: finalType };
        }
      }
      return el;
    });

    if (hasChanges) {
      setElements(updatedElements);
      saveToHistory(updatedElements);
    }
  }, [elements, setElements, saveToHistory]);

  const focusElement = useCallback((index: number) => {
    if (index >= 0 && index < elements.length) {
      const element = document.querySelector(`[data-element-index="${index}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
          const input = element.querySelector('textarea, input');
          if (input instanceof HTMLElement) {
            input.focus();
          }
        }, 300);
      }
    }
  }, [elements]);

  // Structural editing helpers
  const getElementIndex = useCallback((id: string): number => {
    return elements.findIndex(el => el.id === id);
  }, [elements]);

  // Fade In style: Creates blank element of SAME type as current (not always Action!)
  const insertElementAfter = useCallback((id: string, type?: ScreenplayElementType) => {
    // CRITICAL: Clear browser selection first to prevent text duplication
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
    }
    
    const index = getElementIndex(id);
    const currentElement = elements.find(el => el.id === id);
    
    // Use same type as current element (Fade In behavior) or specified type
    const elementType = type || currentElement?.type || 'action';
    
    const newElement: ScreenplayElement = {
      id: `el-${Date.now()}`,
      type: elementType,
      content: '' // ALWAYS BLANK
    };
    
    const updated = index === -1
      ? [...elements, newElement]
      : [...elements.slice(0, index + 1), newElement, ...elements.slice(index + 1)];
    
    updateElementsAtomically(updated);
    
    // Explicitly focus new element at start (prevents browser from duplicating text)
    requestAnimationFrame(() => {
      applyFocusAndCaret(newElement.id, 0);
    });
    
    return { success: true, newElementId: newElement.id };
  }, [elements, getElementIndex, updateElementsAtomically, applyFocusAndCaret]);

  // Simple delete: removes element and focuses previous (preserves editing continuity)
  const deleteElement = useCallback((id: string) => {
    const index = getElementIndex(id);
    if (index === -1) {
      return { success: false };
    }

    let updated = elements.filter(el => el.id !== id);
    
    // Ensure at least one element remains
    if (updated.length === 0) {
      updated = [{
        id: `el-${Date.now()}`,
        type: 'action',
        content: ''
      }];
    }

    updateElementsAtomically(updated);
    
    // Focus previous element to preserve editing continuity
    if (index > 0 && updated[index - 1]) {
      const prevEl = updated[index - 1];
      requestAnimationFrame(() => {
        applyFocusAndCaret(prevEl.id, prevEl.content.length);
      });
    } else if (updated[0]) {
      // If deleted first element, focus new first element
      requestAnimationFrame(() => {
        applyFocusAndCaret(updated[0].id, 0);
      });
    }
    
    return { success: true };
  }, [elements, getElementIndex, updateElementsAtomically, applyFocusAndCaret]);

  // Tab key cycling: Action → Character → Dialogue → Action (Fade In style)
  const cycleElementType = useCallback((id: string) => {
    const element = elements.find(el => el.id === id);
    if (!element) return { success: false };
    
    const typeCycle: Record<ScreenplayElementType, ScreenplayElementType> = {
      'action': 'character',
      'character': 'dialogue',
      'dialogue': 'action',
      'scene_heading': 'action',
      'parenthetical': 'dialogue',
      'transition': 'action',
      'shot': 'action'
    };
    
    const newType = typeCycle[element.type] || 'action';
    const updated = elements.map(el => el.id === id ? { ...el, type: newType } : el);
    updateElementsAtomically(updated);
    
    return { success: true, newType };
  }, [elements, updateElementsAtomically]);

  const updateType = useCallback((id: string, newType: ScreenplayElementType) => {
    const updated = elements.map(el => el.id === id ? { ...el, type: newType } : el);
    updateElementsAtomically(updated, true);
  }, [elements, updateElementsAtomically]);

  const value: ScreenplayContextType = {
    elements,
    setElements,
    activeFormat,
    setActiveFormat,
    history,
    historyIndex,
    saveToHistory,
    undo,
    redo,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
    focusElement,
    updateElement,
    focusedElementId,
    setFocusedElementId,
    cursorPosition,
    setCursorPosition,
    getElementIndex,
    insertElementAfter,
    deleteElement,
    updateType,
    cycleElementType,
    applyFocusAndCaret,
    registerElementRef,
  };

  return (
    <ScreenplayContext.Provider value={value}>
      {children}
    </ScreenplayContext.Provider>
  );
}

export function useScreenplay() {
  const context = useContext(ScreenplayContext);
  if (!context) {
    throw new Error('useScreenplay must be used within ScreenplayProvider');
  }
  return context;
}
