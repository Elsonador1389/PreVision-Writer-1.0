import { LayoutProvider, useLayout } from "@/lib/layout-store";
import { ScreenplayProvider } from "@/lib/screenplay-context";
import { ProjectProvider, useProject } from "@/lib/project-context";
import { SceneProvider } from "@/lib/scene-context";
import { CharacterProvider } from "@/lib/character-context";
import { TopMenuBar } from "@/components/top-menu-bar";
import { LeftWorkspaceSidebar } from "@/components/left-workspace-sidebar";
import { RightSidebar } from "@/components/right-sidebar";
import { ProfessionalScreenplayEditor } from "@/components/professional-screenplay-editor";
import { KeyboardShortcutsDialog } from "@/components/keyboard-shortcuts-dialog";
import { AIAssistantFAB } from "@/components/ai-assistant-fab";
import { ProjectSelector } from "@/components/project-selector";
import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { getAuthToken } from "@/lib/auth-context";

function EditorContent() {
  const { 
    toggleRightSidebar, 
    rightSidebarOpen 
  } = useLayout();
  const { currentProject } = useProject();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleExportPDF = async () => {
    if (!currentProject) {
      toast({
        title: "No Project",
        description: "Please select or create a project first.",
        variant: "destructive"
      });
      return;
    }

    try {
      const token = getAuthToken();
      const response = await fetch(`/api/projects/${currentProject.id}/export/pdf`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to export PDF');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${currentProject.title.replace(/[^a-z0-9]/gi, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast({
        title: "PDF Exported",
        description: "Your screenplay has been exported successfully."
      });
    } catch (error) {
      console.error('PDF export error:', error);
      toast({
        title: "Export Failed",
        description: "Failed to export PDF. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleExportFDX = async () => {
    if (!currentProject) return;
    try {
      const token = getAuthToken();
      const response = await fetch(`/api/projects/${currentProject.id}/export/fdx`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Export failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${currentProject.title.replace(/[^a-z0-9]/gi, '_')}.fdx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast({ title: "FDX Exported", description: "Final Draft file exported successfully." });
    } catch (error) {
      toast({ title: "Export Failed", description: "Failed to export FDX.", variant: "destructive" });
    }
  };

  const handleExportFountain = async () => {
    if (!currentProject) return;
    try {
      const token = getAuthToken();
      const response = await fetch(`/api/projects/${currentProject.id}/export/fountain`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Export failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${currentProject.title.replace(/[^a-z0-9]/gi, '_')}.fountain`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast({ title: "Fountain Exported", description: "Fountain file exported successfully." });
    } catch (error) {
      toast({ title: "Export Failed", description: "Failed to export Fountain.", variant: "destructive" });
    }
  };

  const handleExportTXT = async () => {
    if (!currentProject) return;
    try {
      const token = getAuthToken();
      const response = await fetch(`/api/projects/${currentProject.id}/export/txt`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Export failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${currentProject.title.replace(/[^a-z0-9]/gi, '_')}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast({ title: "Text Exported", description: "Text file exported successfully." });
    } catch (error) {
      toast({ title: "Export Failed", description: "Failed to export text.", variant: "destructive" });
    }
  };

  return (
    <div className="flex h-screen w-full">
      {/* Left Workspace Sidebar - Always Open */}
      <div className="w-80 border-r bg-card/30 backdrop-blur flex-shrink-0 flex flex-col">
        <ProjectSelector />
        <div className="flex-1 overflow-hidden">
          <LeftWorkspaceSidebar />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Menu Bar */}
        <TopMenuBar
          onToggleRightSidebar={toggleRightSidebar}
          onSaveProject={() => console.log("Save project")}
          onExportPDF={handleExportPDF}
          onExportFDX={handleExportFDX}
          onExportFountain={handleExportFountain}
          onExportTXT={handleExportTXT}
          showRightSidebar={rightSidebarOpen}
        />

        {/* Editor Layout */}
        <div className="flex flex-1 overflow-hidden relative">
          {/* Main Editor Area */}
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Top Action Bar */}
            <div className="flex items-center justify-between px-4 py-2 border-b bg-card/30 backdrop-blur">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-medium text-muted-foreground">Screenplay Editor</h2>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setLocation('/subscription')}
                  data-testid="button-subscription"
                >
                  <Settings className="h-4 w-4" />
                </Button>
                <KeyboardShortcutsDialog />
              </div>
            </div>

            {/* Editor */}
            <main className="flex-1 overflow-hidden">
              <ProfessionalScreenplayEditor />
            </main>
          </div>

          {/* Right Sidebar - Toggleable */}
          <RightSidebar />

          {/* AI Assistant Floating Action Button */}
          <AIAssistantFAB />
        </div>
      </div>
    </div>
  );
}

export default function NewEditorPage() {
  return (
    <ProjectProvider>
      <SceneProvider>
        <CharacterProvider>
          <LayoutProvider>
            <ScreenplayProvider>
              <EditorContent />
            </ScreenplayProvider>
          </LayoutProvider>
        </CharacterProvider>
      </SceneProvider>
    </ProjectProvider>
  );
}
