import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EditorContextMenu } from "./context-menu";
import { AIGenerateDialog } from "./ai-generate-dialog";
import { InlineElementEditor } from "./inline-element-editor";
import { useToast } from "@/hooks/use-toast";
import { useScreenplay } from "@/lib/screenplay-context";
import { useProject } from "@/lib/project-context";
import type { ScreenplayElement, ScreenplayElementType } from "@shared/schema";
import type { AIGenerationType } from "@/lib/ai-service";
import { exportToFDX, exportToPDFPreview, importFromFountain, importFromTXT, importFromFDX } from "@/lib/export-utils";
import { SCREENPLAY_TEMPLATES } from "@/lib/templates";
import { TemplateDialog } from "./template-dialog";
import { TitlePageEditor } from "./title-page-editor";
import { SaveTemplateDialog } from "./save-template-dialog";
import { Download, Upload, Undo2, Redo2, FileText, Save } from "lucide-react";

// Industry standard PRECISE measurements in inches
const ELEMENT_STYLES: Record<ScreenplayElementType, React.CSSProperties> = {
  scene_heading: {
    marginLeft: '1.5in',
    marginRight: '1in',
    textAlign: 'left',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: '12pt',
  } as React.CSSProperties,
  action: {
    marginLeft: '1.5in',
    marginRight: '1in',
    textAlign: 'left',
    marginBottom: '12pt',
  },
  character: {
    marginLeft: '3.7in', // Centered at ~3.7in from left
    marginRight: '1in',
    textAlign: 'left',
    textTransform: 'uppercase',
    marginBottom: '6pt',
  } as React.CSSProperties,
  dialogue: {
    marginLeft: '2.5in', // ~3.7in center with 2.5in left margin
    marginRight: '2.5in',
    textAlign: 'left',
    marginBottom: '12pt',
  },
  parenthetical: {
    marginLeft: '3.1in',
    marginRight: '2.5in',
    textAlign: 'left',
    fontStyle: 'italic',
    marginTop: '-6pt',
    marginBottom: '6pt',
  },
  transition: {
    marginLeft: '6in', // Right aligned at 6in industry standard
    marginRight: '1in',
    textAlign: 'right',
    textTransform: 'uppercase',
    marginBottom: '12pt',
  } as React.CSSProperties,
  shot: {
    marginLeft: '1.5in',
    marginRight: '1in',
    textAlign: 'left',
    textTransform: 'uppercase',
    marginBottom: '12pt',
  } as React.CSSProperties,
};

const ELEMENT_LABELS: Record<ScreenplayElementType, string> = {
  scene_heading: "Scene Heading",
  action: "Action",
  character: "Character",
  dialogue: "Dialogue",
  parenthetical: "Parenthetical",
  transition: "Transition",
  shot: "Shot",
};

const ELEMENT_COLORS: Record<ScreenplayElementType, string> = {
  scene_heading: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30",
  action: "bg-gray-500/10 text-gray-700 dark:text-gray-300 border-gray-500/30",
  character: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30",
  dialogue: "bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/30",
  parenthetical: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  transition: "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30",
  shot: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/30",
};

const AUTOSAVE_KEY = 'prevision-screenplay-autosave';
const AUTOSAVE_DELAY = 2000; // 2 seconds

export function ScreenplayEditor() {
  const [currentElement, setCurrentElement] = useState<ScreenplayElementType>("action");
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [aiGenerateType, setAIGenerateType] = useState<AIGenerationType>('scene');
  const [currentInput, setCurrentInput] = useState("");
  const { toast } = useToast();
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [showSaveTemplateDialog, setShowSaveTemplateDialog] = useState(false);
  const [showTitlePageDialog, setShowTitlePageDialog] = useState(false);
  const [lastSaveTime, setLastSaveTime] = useState<Date | null>(null);
  const editorInputRef = useRef<HTMLDivElement>(null);
  
  // Use screenplay context as single source of truth
  const { 
    elements, 
    setElements, 
    activeFormat, 
    setActiveFormat, 
    saveToHistory, 
    undo, 
    redo, 
    canUndo, 
    canRedo, 
    history, 
    historyIndex, 
    updateElement, 
    focusedElementId, 
    setFocusedElementId,
    insertElementAfter,
    deleteElement,
    updateType,
    cycleElementType,
    applyFocusAndCaret,
  } = useScreenplay();
  
  // Get current project info from project context
  const { currentProject } = useProject();
  
  const projectInfo = {
    title: currentProject?.title || "UNTITLED SCREENPLAY",
    author: currentProject?.author || "Unknown Author",
    contact: currentProject?.contact || ""
  };

  // Fade In style event handlers
  const handleEnter = useCallback((elementId: string) => {
    // Create blank element of SAME type as current (Fade In behavior)
    insertElementAfter(elementId);
  }, [insertElementAfter]);

  const handleBackspaceOnEmpty = useCallback((elementId: string) => {
    // Delete empty element and focus previous
    deleteElement(elementId);
  }, [deleteElement]);

  const handleTab = useCallback((elementId: string) => {
    // Cycle element type: Action → Character → Dialogue → Action (Fade In style)
    cycleElementType(elementId);
  }, [cycleElementType]);

  // Calculate pages - roughly 55 lines per page
  const LINES_PER_PAGE = 55;
  const getPages = () => {
    const pages: ScreenplayElement[][] = [];
    let currentPage: ScreenplayElement[] = [];
    let currentLines = 0;

    elements.forEach((element) => {
      // Estimate lines for this element (rough calculation)
      const estimatedLines = Math.max(1, Math.ceil(element.content.length / 60));
      
      if (currentLines + estimatedLines > LINES_PER_PAGE && currentPage.length > 0) {
        // Start new page
        pages.push([...currentPage]);
        currentPage = [element];
        currentLines = estimatedLines;
      } else {
        currentPage.push(element);
        currentLines += estimatedLines;
      }
    });

    // Add last page if has content
    if (currentPage.length > 0) {
      pages.push(currentPage);
    }

    return pages.length > 0 ? pages : [[]];
  };

  const pages = getPages();

  // Track last save time from localStorage
  useEffect(() => {
    const interval = setInterval(() => {
      const saved = localStorage.getItem('kbanimate_screenplay_autosave');
      if (saved) {
        try {
          const data = JSON.parse(saved);
          if (data.timestamp) {
            setLastSaveTime(new Date(data.timestamp));
          }
        } catch (e) {
          // Ignore
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Keyboard shortcuts for undo/redo (context handles the logic)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.shiftKey && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          redo();
        } else if (e.key.toLowerCase() === 'z') {
          e.preventDefault();
          undo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  // Export functions
  const exportToTXT = useCallback(() => {
    let content = `${projectInfo.title}\n`;
    content += `Written by ${projectInfo.author}\n`;
    content += `${projectInfo.contact}\n\n`;
    content += '='.repeat(60) + '\n\n';
    
    elements.forEach(el => {
      content += `${el.content}\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectInfo.title.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Exported",
      description: "Screenplay exported as TXT",
    });
  }, [elements, projectInfo, toast]);

  const exportToFountain = useCallback(() => {
    let content = `Title: ${projectInfo.title}\n`;
    content += `Author: ${projectInfo.author}\n`;
    content += `Contact: ${projectInfo.contact}\n\n`;
    
    elements.forEach(el => {
      switch (el.type) {
        case 'scene_heading':
          content += `${el.content}\n\n`;
          break;
        case 'character':
          content += `${el.content}\n`;
          break;
        case 'dialogue':
          content += `${el.content}\n\n`;
          break;
        case 'parenthetical':
          content += `${el.content}\n`;
          break;
        case 'transition':
          content += `> ${el.content}\n\n`;
          break;
        default:
          content += `${el.content}\n\n`;
      }
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectInfo.title.replace(/\s+/g, '_')}.fountain`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Exported",
      description: "Screenplay exported as Fountain",
    });
  }, [elements, projectInfo, toast]);

  const exportToFDXFile = useCallback(() => {
    const fdx = exportToFDX(elements, projectInfo);
    const blob = new Blob([fdx], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectInfo.title.replace(/\s+/g, '_')}.fdx`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Exported",
      description: "Screenplay exported as Final Draft (.fdx)",
    });
  }, [elements, projectInfo, toast]);

  const exportToPDF = useCallback(() => {
    const htmlContent = exportToPDFPreview(elements, projectInfo);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    
    toast({
      title: "PDF Preview",
      description: "Opening PDF preview. Use browser print (Ctrl+P) to save as PDF.",
    });
  }, [elements, projectInfo, toast]);

  const handleImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      let imported: ScreenplayElement[] = [];

      if (file.name.endsWith('.fountain')) {
        imported = importFromFountain(content);
      } else if (file.name.endsWith('.txt')) {
        imported = importFromTXT(content);
      } else if (file.name.endsWith('.fdx')) {
        imported = importFromFDX(content);
      }

      if (imported.length > 0) {
        setElements(imported);
        saveToHistory(imported);
        toast({
          title: "Imported",
          description: `Loaded ${imported.length} elements from ${file.name}`,
        });
      }
    };
    reader.readAsText(file);
  }, [toast, saveToHistory, setElements]);

  const handleApplyTemplate = useCallback((templateId: string, isCustom?: boolean, customTemplate?: any) => {
    if (isCustom && customTemplate) {
      setActiveFormat(customTemplate.format);
      setElements(customTemplate.elements);
      saveToHistory(customTemplate.elements);
      toast({
        title: "Template Applied",
        description: `${customTemplate.name} loaded successfully`,
      });
    } else {
      const template = SCREENPLAY_TEMPLATES.find(t => t.id === templateId);
      if (template) {
        setActiveFormat(template.format);
        setElements(template.elements);
        saveToHistory(template.elements);
        toast({
          title: "Template Applied",
          description: `${template.name} loaded with ${template.format.name}`,
        });
      }
    }
  }, [toast, saveToHistory, setElements, setActiveFormat]);

  const handleAddElement = (type: ScreenplayElementType) => {
    setCurrentElement(type);
    toast({
      title: "Element changed",
      description: `Now writing: ${ELEMENT_LABELS[type]}`,
    });
  };

  const handleAIGenerate = (type: 'scene' | 'dialogue' | 'action') => {
    const typeMap: Record<typeof type, AIGenerationType> = {
      scene: 'scene',
      dialogue: 'dialogue',
      action: 'action',
    };
    setAIGenerateType(typeMap[type]);
    setShowAIDialog(true);
  };

  const parseAndInsertAIContent = (content: string, type: AIGenerationType) => {
    const lines = content.trim().split('\n').filter(line => line.trim());
    const newElements: ScreenplayElement[] = [];

    // Parse generated content and create elements
    lines.forEach((line, index) => {
      const trimmed = line.trim();
      
      // Detect element type based on formatting
      if (trimmed.match(/^(INT\.|EXT\.)/i)) {
        // Scene heading
        const content = activeFormat.autoCapitalize?.sceneHeading ? trimmed.toUpperCase() : trimmed;
        newElements.push({
          id: `ai-${Date.now()}-${index}`,
          type: 'scene_heading',
          content,
        });
      } else if (trimmed === trimmed.toUpperCase() && trimmed.length < 50 && !trimmed.includes('.')) {
        // Character name (all caps, short, no period)
        const content = activeFormat.autoCapitalize?.character ? trimmed.toUpperCase() : trimmed;
        newElements.push({
          id: `ai-${Date.now()}-${index}`,
          type: 'character',
          content,
        });
      } else if (trimmed.match(/^\([^)]+\)$/)) {
        // Parenthetical
        newElements.push({
          id: `ai-${Date.now()}-${index}`,
          type: 'parenthetical',
          content: trimmed,
        });
      } else if (trimmed.match(/^(CUT TO:|FADE TO:|DISSOLVE TO:)/i)) {
        // Transition (always uppercase by industry standard)
        newElements.push({
          id: `ai-${Date.now()}-${index}`,
          type: 'transition',
          content: trimmed.toUpperCase(),
        });
      } else if (trimmed) {
        // Default: action or dialogue based on previous element
        const lastElement = newElements[newElements.length - 1];
        const isDialogue = lastElement?.type === 'character' || lastElement?.type === 'parenthetical';
        
        newElements.push({
          id: `ai-${Date.now()}-${index}`,
          type: isDialogue ? 'dialogue' : 'action',
          content: trimmed,
        });
      }
    });

    // Add new elements to screenplay
    const updated = [...elements, ...newElements];
    setElements(updated);
    saveToHistory(updated);
    
    toast({
      title: "AI content added!",
      description: `Added ${newElements.length} new elements to screenplay.`,
    });
  };

  const handleAIGenerated = (content: string) => {
    console.log('AI generated content to add:', content);
    parseAndInsertAIContent(content, aiGenerateType);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && currentInput === "") {
      // Exit current element mode and return to action on empty input
      e.preventDefault();
      const types = activeFormat.defaultElementCycle || ['action'];
      setCurrentElement(types[0]);
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      
      // Add current input as element
      if (currentInput.trim()) {
        // Apply auto-capitalization based on format settings
        let content = currentInput.trim();
        if (currentElement === 'scene_heading' && activeFormat.autoCapitalize?.sceneHeading) {
          content = content.toUpperCase();
        } else if (currentElement === 'character' && activeFormat.autoCapitalize?.character) {
          content = content.toUpperCase();
        } else if (currentElement === 'transition') {
          // Transitions are always uppercase by industry standard
          content = content.toUpperCase();
        }
        
        const newElement: ScreenplayElement = {
          id: `manual-${Date.now()}`,
          type: currentElement,
          content,
        };
        
        const updated = [...elements, newElement];
        setElements(updated);
        saveToHistory(updated);
        
        // Clear input and move to next element in cycle
        setCurrentInput("");
        
        const types = activeFormat.defaultElementCycle || ['action'];
        const currentIndex = types.indexOf(currentElement);
        if (currentIndex >= 0) {
          setCurrentElement(types[(currentIndex + 1) % types.length]);
        } else {
          setCurrentElement(types[0]);
        }
      }
    }
  };

  return (
    <>
      <EditorContextMenu
        onAddElement={handleAddElement}
        onAIGenerate={handleAIGenerate}
      >
        <div className="h-full flex flex-col bg-background">
          {/* Toolbar - Compact Layout */}
          <div className="flex items-center justify-between px-4 py-2 border-b bg-card/50 backdrop-blur">
            <div className="flex items-center gap-2">
              <Badge 
                variant="outline" 
                className={`${ELEMENT_COLORS[currentElement]} border text-xs`}
              >
                {ELEMENT_LABELS[currentElement]}
              </Badge>
              
              {/* Undo/Redo */}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={undo}
                disabled={historyIndex <= 0}
                data-testid="button-undo"
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={redo}
                disabled={historyIndex >= history.length - 1}
                data-testid="button-redo"
                title="Redo (Ctrl+Shift+Z)"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </Button>
              
              <div className="h-4 w-px bg-border mx-1" />
              
              {/* Export/Import - Icons only */}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={exportToPDF}
                data-testid="button-export-pdf"
                title="Export to PDF"
              >
                <Download className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => document.getElementById('file-import')?.click()}
                data-testid="button-import"
                title="Import (.fountain, .fdx, .txt)"
              >
                <Upload className="h-3.5 w-3.5" />
              </Button>
              <input
                id="file-import"
                type="file"
                accept=".fountain,.fdx,.txt"
                className="hidden"
                onChange={handleImport}
                data-testid="input-file-import"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTemplateDialog(true)}
                data-testid="button-templates"
                className="text-xs h-7 px-2"
                title="Templates"
              >
                <FileText className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSaveTemplateDialog(true)}
                data-testid="button-save-template"
                className="text-xs h-7 px-2"
                title="Save as Template"
              >
                <Save className="h-3.5 w-3.5" />
              </Button>
              
              {lastSaveTime && (
                <span className="text-xs text-muted-foreground ml-2">
                  Saved {lastSaveTime.toLocaleTimeString()}
                </span>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Pages</span>
                <span className="font-semibold" data-testid="text-page-count">{pages.length + 1}</span>
              </div>
              <div className="h-4 w-px bg-border" />
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Words</span>
                <span className="font-semibold" data-testid="text-word-count">
                  {elements.reduce((sum, el) => sum + el.content.split(' ').length, 0)}
                </span>
              </div>
              <div className="h-4 w-px bg-border" />
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Runtime</span>
                <span className="font-semibold">~{Math.ceil(elements.length / 10)} min</span>
              </div>
            </div>
          </div>

          {/* Editor - Industry Standard Paper Size with PRECISE inch-based margins */}
          <div className="flex-1 overflow-auto bg-gradient-to-b from-background to-muted/10">
            <div className="max-w-[8.5in] mx-auto py-16 space-y-8">
              
              {/* FIRST PAGE - Title Page */}
              <div 
                className="bg-background rounded-lg shadow-xl border-2 border-border/50 relative cursor-pointer hover-elevate active-elevate-2 group" 
                style={{ height: '11in' }}
                onClick={() => setShowTitlePageDialog(true)}
                data-testid="button-title-page"
              >
                <div 
                  className="font-screenplay leading-[1.5] flex flex-col items-center justify-center h-full relative"
                  style={{ fontSize: '12pt' }}
                >
                  <div className="text-center space-y-6">
                    <h1 
                      className="text-2xl font-bold uppercase tracking-wide"
                      style={{ fontSize: '14pt' }}
                      data-testid="text-screenplay-title"
                    >
                      {projectInfo.title}
                    </h1>
                    <div className="mt-16 space-y-3">
                      <p className="text-sm">Written by</p>
                      <p className="font-semibold" data-testid="text-screenplay-author">
                        {projectInfo.author}
                      </p>
                    </div>
                  </div>
                  <div 
                    className="absolute text-xs"
                    style={{ bottom: '1in', right: '1in' }}
                    data-testid="text-screenplay-contact"
                  >
                    {projectInfo.contact}
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center bg-background/90 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="text-center">
                      <FileText className="h-12 w-12 mx-auto mb-2 text-primary" />
                      <p className="text-sm font-semibold">Click to Edit Title Page</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* SCREENPLAY PAGES - Auto-paginated */}
              {pages.map((pageElements, pageIndex) => (
                <div 
                  key={`page-${pageIndex}`}
                  className="bg-background rounded-lg shadow-xl border-2 border-border/50 min-h-[11in] relative cursor-text"
                  onClick={() => {
                    if (pageIndex === pages.length - 1) {
                      editorInputRef.current?.focus();
                    }
                  }}
                >
                  {/* Page Number - top right industry standard */}
                  <div 
                    className="absolute text-sm text-muted-foreground font-screenplay"
                    style={{ top: '0.5in', right: '1in' }}
                  >
                    {pageIndex + 2}.
                  </div>

                  <div 
                    className="font-screenplay leading-[1.5] pt-[1in]"
                    style={{ 
                      fontSize: '12pt',
                      paddingBottom: '1in',
                    }}
                  >
                    {pageElements.map((element) => (
                      <InlineElementEditor
                        key={element.id}
                        element={element}
                        style={ELEMENT_STYLES[element.type]}
                        onUpdate={updateElement}
                        isFocused={focusedElementId === element.id}
                        onFocus={() => setFocusedElementId(element.id)}
                        onBlur={() => setFocusedElementId(null)}
                        onEnter={handleEnter}
                        onBackspaceOnEmpty={handleBackspaceOnEmpty}
                        onTab={handleTab}
                      />
                    ))}
                    
                    {/* Active input only on last page */}
                    {pageIndex === pages.length - 1 && (
                      <div
                        ref={editorInputRef}
                        contentEditable
                        suppressContentEditableWarning
                        style={ELEMENT_STYLES[currentElement]}
                        className="outline-none min-h-[1.5em] focus:bg-primary/5 rounded px-2 -mx-2 transition-colors"
                        onInput={(e) => setCurrentInput(e.currentTarget.textContent || '')}
                        onKeyDown={handleInputKeyDown}
                        data-placeholder={`${ELEMENT_LABELS[currentElement]}...`}
                        data-testid="input-screenplay-editor"
                      />
                    )}
                  </div>

                  {/* Watermark */}
                  <div 
                    className="absolute text-xs text-muted-foreground/30 font-sans"
                    style={{ bottom: '0.5in', right: '1in' }}
                  >
                    KBAnimate Writer
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </EditorContextMenu>

      <AIGenerateDialog
        open={showAIDialog}
        onOpenChange={setShowAIDialog}
        type={aiGenerateType}
        onGenerated={handleAIGenerated}
      />
      
      <TemplateDialog
        open={showTemplateDialog}
        onOpenChange={setShowTemplateDialog}
        onSelect={handleApplyTemplate}
      />

      <SaveTemplateDialog
        open={showSaveTemplateDialog}
        onOpenChange={setShowSaveTemplateDialog}
        elements={elements}
      />

      <Dialog open={showTitlePageDialog} onOpenChange={setShowTitlePageDialog}>
        <DialogContent className="max-w-md" data-testid="dialog-title-page-editor">
          <DialogHeader>
            <DialogTitle>Edit Title Page</DialogTitle>
          </DialogHeader>
          <TitlePageEditor onClose={() => setShowTitlePageDialog(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
