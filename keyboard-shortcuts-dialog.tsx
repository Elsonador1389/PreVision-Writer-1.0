import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Keyboard } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Shortcut {
  keys: string[];
  description: string;
  category: string;
}

const shortcuts: Shortcut[] = [
  // Screenplay Elements
  { keys: ["Enter"], description: "New scene heading (at start) - Auto CAPS, flush left", category: "Screenplay Elements" },
  { keys: ["Enter"], description: "New action line - Left-aligned, first word capitalized", category: "Screenplay Elements" },
  { keys: ["Enter"], description: "Character name - Centered, CAPS", category: "Screenplay Elements" },
  { keys: ["Enter"], description: "Dialogue - Centered under Character", category: "Screenplay Elements" },
  { keys: ["(", ")"], description: "Parenthetical (Wrylie) - Centered, italics", category: "Screenplay Elements" },
  
  // Navigation & Editing
  { keys: ["Enter"], description: "New line within current element (dialogue/action)", category: "Navigation & Editing" },
  { keys: ["Shift", "Enter"], description: "Move to next logical element", category: "Navigation & Editing" },
  { keys: ["Ctrl", "↑"], description: "Jump to previous scene", category: "Navigation & Editing" },
  { keys: ["Ctrl", "↓"], description: "Jump to next scene", category: "Navigation & Editing" },
  
  // AI Features
  { keys: ["Ctrl", "Space"], description: "Show AI suggestions inline (dialogue, action, plot)", category: "AI Features" },
  { keys: ["→"], description: "Accept AI suggestion", category: "AI Features" },
  { keys: ["Enter"], description: "Accept AI suggestion (alternative)", category: "AI Features" },
  
  // File Operations
  { keys: ["Ctrl", "S"], description: "Save project", category: "File Operations" },
  { keys: ["Ctrl", "Z"], description: "Undo last action", category: "File Operations" },
  { keys: ["Ctrl", "Shift", "Z"], description: "Redo last action", category: "File Operations" },
  { keys: ["Ctrl", "Shift", "E"], description: "Export dialog (PDF, FDX, Fountain, TXT)", category: "File Operations" },
  
  // Search & Tools
  { keys: ["Ctrl", "F"], description: "Search within script", category: "Search & Tools" },
  { keys: ["Ctrl", "Shift", "F"], description: "Advanced search & replace", category: "Search & Tools" },
  { keys: ["Ctrl", "T"], description: "Quick insert panel (characters, scenes, templates)", category: "Search & Tools" },
  { keys: ["Ctrl", "B"], description: "Add bookmark for quick jump", category: "Search & Tools" },
  { keys: ["Ctrl", "Shift", "S"], description: "Show stats dashboard", category: "Search & Tools" },
];

function KeyBadge({ keyLabel }: { keyLabel: string }) {
  return (
    <Badge 
      variant="outline" 
      className="px-2 py-1 font-mono text-xs bg-card border-2 min-w-[2rem] justify-center"
    >
      {keyLabel}
    </Badge>
  );
}

function ShortcutRow({ shortcut }: { shortcut: Shortcut }) {
  return (
    <div className="flex items-start gap-4 py-2 hover-elevate px-3 rounded-md transition-colors">
      <div className="flex items-center gap-1 min-w-[180px]">
        {shortcut.keys.map((key, index) => (
          <div key={index} className="flex items-center gap-1">
            {index > 0 && <span className="text-muted-foreground text-xs">+</span>}
            <KeyBadge keyLabel={key} />
          </div>
        ))}
      </div>
      <p className="text-sm text-foreground flex-1 leading-relaxed pt-1">
        {shortcut.description}
      </p>
    </div>
  );
}

export function KeyboardShortcutsDialog() {
  // Group shortcuts by category
  const categories = Array.from(new Set(shortcuts.map(s => s.category)));
  
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          data-testid="button-keyboard-shortcuts"
        >
          <Keyboard className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Keyboard className="h-6 w-6 text-primary" />
            Keyboard Shortcuts
          </DialogTitle>
          <DialogDescription>
            Master these shortcuts to write faster and more efficiently
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="flex-1 px-6 pb-6">
          <div className="space-y-6">
            {categories.map((category) => (
              <Card key={category} className="p-4">
                <h3 className="font-semibold text-sm text-primary mb-3 uppercase tracking-wide">
                  {category}
                </h3>
                <div className="space-y-1">
                  {shortcuts
                    .filter(s => s.category === category)
                    .map((shortcut, index) => (
                      <ShortcutRow key={index} shortcut={shortcut} />
                    ))}
                </div>
              </Card>
            ))}
            
            {/* Auto Features Info */}
            <Card className="p-4 bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
              <h3 className="font-semibold text-sm text-primary mb-2 uppercase tracking-wide">
                Auto Features
              </h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>• <span className="text-foreground font-medium">Auto-capitalization:</span> Character names, scene headings, first word of action lines</p>
                <p>• <span className="text-foreground font-medium">Auto-numbering:</span> Scenes are automatically numbered</p>
                <p>• <span className="text-foreground font-medium">Auto-save:</span> Your work is automatically saved</p>
                <p>• <span className="text-foreground font-medium">Smart detection:</span> Element type auto-detected based on context</p>
              </div>
            </Card>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
