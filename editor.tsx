import { SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { ScreenplayEditor } from "@/components/screenplay-editor";
import { KeyboardShortcutsDialog } from "@/components/keyboard-shortcuts-dialog";
import { Download, Save } from "lucide-react";

export default function EditorPage() {
  return (
    <div className="flex flex-col h-screen relative">
      <div className="ambient-glow fixed inset-0 pointer-events-none z-0" />
      <header className="flex items-center justify-between px-4 py-2.5 border-b glass-effect relative z-10">
        <div className="flex items-center gap-3">
          <SidebarTrigger data-testid="button-sidebar-toggle" />
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-sm">
              <span className="text-primary-foreground font-bold text-xs">PV</span>
            </div>
            <h1 className="font-bold text-base gradient-text">
              PreVision Writer
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-8"
            onClick={() => console.log("Save project")}
            data-testid="button-save"
          >
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
          <Button
            variant="default"
            size="sm"
            className="h-8 bg-gradient-to-r from-primary to-primary/90 glow-on-hover"
            onClick={() => console.log("Export screenplay")}
            data-testid="button-export"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <div className="h-4 w-px bg-border mx-1" />
          <KeyboardShortcutsDialog />
          <ThemeToggle />
        </div>
      </header>
      <main className="flex-1 overflow-hidden relative z-10">
        <ScreenplayEditor />
      </main>
    </div>
  );
}
