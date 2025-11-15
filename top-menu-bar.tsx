import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
  MenubarCheckboxItem,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
} from "@/components/ui/menubar";
import { 
  FileText, 
  FolderOpen, 
  Save, 
  Download, 
  Undo, 
  Redo, 
  Scissors, 
  Copy, 
  ClipboardPaste,
  Eye,
  Maximize,
  Sun,
  Moon,
  HelpCircle,
  BookOpen,
  Sparkles,
  Layout,
  Plus
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";

interface TopMenuBarProps {
  onNewProject?: () => void;
  onOpenProject?: () => void;
  onSaveProject?: () => void;
  onExportPDF?: () => void;
  onExportFDX?: () => void;
  onExportFountain?: () => void;
  onExportTXT?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onToggleAIPanel?: () => void;
  onToggleRightSidebar?: () => void;
  onToggleFullscreen?: () => void;
  showAIPanel?: boolean;
  showRightSidebar?: boolean;
}

export function TopMenuBar({
  onNewProject,
  onOpenProject,
  onSaveProject,
  onExportPDF,
  onExportFDX,
  onExportFountain,
  onExportTXT,
  onUndo,
  onRedo,
  onToggleAIPanel,
  onToggleRightSidebar,
  onToggleFullscreen,
  showAIPanel = true,
  showRightSidebar = true,
}: TopMenuBarProps) {
  const { theme, setTheme } = useTheme();

  return (
    <Menubar className="rounded-none border-b border-border bg-card/50 backdrop-blur h-10">
      {/* File Menu */}
      <MenubarMenu>
        <MenubarTrigger className="cursor-pointer" data-testid="menu-file">
          <FileText className="h-3.5 w-3.5 mr-1.5 text-blue-600 dark:text-blue-400" />
          File
        </MenubarTrigger>
        <MenubarContent>
          <MenubarItem onClick={onNewProject} data-testid="menu-file-new">
            <Plus className="h-4 w-4 mr-2 text-green-600 dark:text-green-400" />
            New Project
            <MenubarShortcut>Ctrl+N</MenubarShortcut>
          </MenubarItem>
          <MenubarItem onClick={onOpenProject} data-testid="menu-file-open">
            <FolderOpen className="h-4 w-4 mr-2 text-amber-600 dark:text-amber-400" />
            Open Project
            <MenubarShortcut>Ctrl+O</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem onClick={onSaveProject} data-testid="menu-file-save">
            <Save className="h-4 w-4 mr-2 text-emerald-600 dark:text-emerald-400" />
            Save
            <MenubarShortcut>Ctrl+S</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarSub>
            <MenubarSubTrigger data-testid="menu-file-export">
              <Download className="h-4 w-4 mr-2 text-violet-600 dark:text-violet-400" />
              Export
            </MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem onClick={onExportPDF} data-testid="menu-file-export-pdf">
                <FileText className="h-4 w-4 mr-2 text-red-600 dark:text-red-400" />
                PDF (Industry Standard)
              </MenubarItem>
              <MenubarItem onClick={onExportFDX} data-testid="menu-file-export-fdx">
                <FileText className="h-4 w-4 mr-2 text-blue-600 dark:text-blue-400" />
                FDX (Final Draft)
              </MenubarItem>
              <MenubarItem onClick={onExportFountain} data-testid="menu-file-export-fountain">
                <FileText className="h-4 w-4 mr-2 text-green-600 dark:text-green-400" />
                Fountain
              </MenubarItem>
              <MenubarItem onClick={onExportTXT} data-testid="menu-file-export-txt">
                <FileText className="h-4 w-4 mr-2 text-gray-600 dark:text-gray-400" />
                Plain Text
              </MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>

      {/* Edit Menu */}
      <MenubarMenu>
        <MenubarTrigger className="cursor-pointer" data-testid="menu-edit">
          <Scissors className="h-3.5 w-3.5 mr-1.5 text-orange-600 dark:text-orange-400" />
          Edit
        </MenubarTrigger>
        <MenubarContent>
          <MenubarItem onClick={onUndo} data-testid="menu-edit-undo">
            <Undo className="h-4 w-4 mr-2 text-blue-600 dark:text-blue-400" />
            Undo
            <MenubarShortcut>Ctrl+Z</MenubarShortcut>
          </MenubarItem>
          <MenubarItem onClick={onRedo} data-testid="menu-edit-redo">
            <Redo className="h-4 w-4 mr-2 text-indigo-600 dark:text-indigo-400" />
            Redo
            <MenubarShortcut>Ctrl+Y</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem data-testid="menu-edit-cut">
            <Scissors className="h-4 w-4 mr-2 text-red-600 dark:text-red-400" />
            Cut
            <MenubarShortcut>Ctrl+X</MenubarShortcut>
          </MenubarItem>
          <MenubarItem data-testid="menu-edit-copy">
            <Copy className="h-4 w-4 mr-2 text-sky-600 dark:text-sky-400" />
            Copy
            <MenubarShortcut>Ctrl+C</MenubarShortcut>
          </MenubarItem>
          <MenubarItem data-testid="menu-edit-paste">
            <ClipboardPaste className="h-4 w-4 mr-2 text-teal-600 dark:text-teal-400" />
            Paste
            <MenubarShortcut>Ctrl+V</MenubarShortcut>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>

      {/* View Menu */}
      <MenubarMenu>
        <MenubarTrigger className="cursor-pointer" data-testid="menu-view">
          <Eye className="h-3.5 w-3.5 mr-1.5 text-purple-600 dark:text-purple-400" />
          View
        </MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem 
            checked={showRightSidebar}
            onCheckedChange={onToggleRightSidebar}
            data-testid="menu-view-right-sidebar"
          >
            <Layout className="h-4 w-4 mr-2 text-indigo-600 dark:text-indigo-400" />
            Right Sidebar
          </MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarItem onClick={onToggleFullscreen} data-testid="menu-view-fullscreen">
            <Maximize className="h-4 w-4 mr-2 text-cyan-600 dark:text-cyan-400" />
            Fullscreen
            <MenubarShortcut>F11</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarSub>
            <MenubarSubTrigger>
              {theme === 'dark' ? (
                <Moon className="h-4 w-4 mr-2 text-indigo-600 dark:text-indigo-400" />
              ) : (
                <Sun className="h-4 w-4 mr-2 text-amber-600 dark:text-amber-400" />
              )}
              Theme
            </MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem 
                onClick={() => setTheme('light')}
                data-testid="menu-view-theme-light"
              >
                <Sun className="h-4 w-4 mr-2 text-amber-600 dark:text-amber-400" />
                Light
              </MenubarItem>
              <MenubarItem 
                onClick={() => setTheme('dark')}
                data-testid="menu-view-theme-dark"
              >
                <Moon className="h-4 w-4 mr-2 text-indigo-600 dark:text-indigo-400" />
                Dark
              </MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>

      {/* Help Menu */}
      <MenubarMenu>
        <MenubarTrigger className="cursor-pointer" data-testid="menu-help">
          <HelpCircle className="h-3.5 w-3.5 mr-1.5 text-rose-600 dark:text-rose-400" />
          Help
        </MenubarTrigger>
        <MenubarContent>
          <MenubarItem data-testid="menu-help-docs">
            <BookOpen className="h-4 w-4 mr-2 text-blue-600 dark:text-blue-400" />
            Documentation
            <MenubarShortcut>F1</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem data-testid="menu-help-about">
            About PreVision Writer
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}
