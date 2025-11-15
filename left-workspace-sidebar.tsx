import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Film, Users, Search, Bookmark, MessageSquare, FileText } from "lucide-react";
import { SceneManager } from "./scene-manager";
import { CharacterManager } from "./character-manager";
import { TitlePageEditor } from "./title-page-editor";
import { SearchPanel } from "./search-panel";
import { BookmarksPanel } from "./bookmarks-panel";
import { DialogueToolsPanel } from "./dialogue-tools-panel";
import { ActionToolsPanel } from "./action-tools-panel";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export function LeftWorkspaceSidebar() {
  const [showCharacterDialog, setShowCharacterDialog] = useState(false);
  const [newCharacterName, setNewCharacterName] = useState("");
  const [newCharacterDesc, setNewCharacterDesc] = useState("");
  const [showSceneDialog, setShowSceneDialog] = useState(false);
  const [newSceneTitle, setNewSceneTitle] = useState("");
  const { toast } = useToast();

  const handleAddCharacter = () => {
    setShowCharacterDialog(true);
  };

  const handleSaveCharacter = () => {
    if (newCharacterName.trim()) {
      toast({
        title: "Character Added",
        description: `${newCharacterName} has been added to your screenplay.`,
      });
      setShowCharacterDialog(false);
      setNewCharacterName("");
      setNewCharacterDesc("");
    }
  };

  const handleAddScene = () => {
    setShowSceneDialog(true);
  };

  const handleSaveScene = () => {
    if (newSceneTitle.trim()) {
      toast({
        title: "Scene Added",
        description: `${newSceneTitle} has been added to your screenplay.`,
      });
      setShowSceneDialog(false);
      setNewSceneTitle("");
    }
  };

  const handleSceneClick = (sceneId: string) => {
    const element = document.querySelector(`[data-scene-id="${sceneId}"]`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <div className="flex flex-col gap-1">
          <h1 className="leading-none flex items-baseline">
            <span className="font-black text-4xl -tracking-wider bg-gradient-to-br from-white to-neutral-400 dark:from-neutral-100 dark:to-neutral-500 bg-clip-text text-transparent">P</span><span className="font-semibold text-lg -ml-0.5 tracking-tight text-neutral-900 dark:text-neutral-100">re</span><span className="font-black text-4xl -ml-0.5 -tracking-wider bg-gradient-to-br from-white to-neutral-400 dark:from-neutral-100 dark:to-neutral-500 bg-clip-text text-transparent">V</span><span className="font-semibold text-lg -ml-0.5 tracking-tight text-neutral-900 dark:text-neutral-100">ision</span><span className="font-medium text-base ml-1.5 tracking-tight text-neutral-900 dark:text-neutral-100">Writer</span>
          </h1>
          <p className="text-xs text-white dark:text-neutral-100 font-medium tracking-wide">
            Version 1.0
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <Accordion 
          type="multiple" 
          defaultValue={[]} 
          className="w-full"
        >
          {/* Title Page */}
          <AccordionItem value="titlepage" className="border-b">
            <AccordionTrigger className="px-4 py-3 hover:no-underline hover-elevate">
              <div className="flex items-center gap-2 text-sm font-medium">
                <FileText className="h-4 w-4 text-primary" />
                <span>Title Page</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-0">
              <TitlePageEditor />
            </AccordionContent>
          </AccordionItem>

          {/* Scene Manager */}
          <AccordionItem value="scenes" className="border-b">
            <AccordionTrigger className="px-4 py-3 hover:no-underline hover-elevate">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Film className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                <span>Scenes</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-2 pb-2">
              <SceneManager 
                onSceneAdd={handleAddScene} 
                onSceneClick={handleSceneClick}
              />
            </AccordionContent>
          </AccordionItem>

          {/* Character Manager */}
          <AccordionItem value="characters" className="border-b">
            <AccordionTrigger className="px-4 py-3 hover:no-underline hover-elevate">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>Characters</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-2 pb-2">
              <CharacterManager onCharacterAdd={handleAddCharacter} />
            </AccordionContent>
          </AccordionItem>

          {/* Dialogue Tools */}
          <AccordionItem value="dialogue" className="border-b">
            <AccordionTrigger className="px-4 py-3 hover:no-underline hover-elevate">
              <div className="flex items-center gap-2 text-sm font-medium">
                <MessageSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Dialogue Tools</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-0">
              <DialogueToolsPanel />
            </AccordionContent>
          </AccordionItem>

          {/* Action Tools */}
          <AccordionItem value="action" className="border-b">
            <AccordionTrigger className="px-4 py-3 hover:no-underline hover-elevate">
              <div className="flex items-center gap-2 text-sm font-medium">
                <FileText className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>Action Tools</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-0">
              <ActionToolsPanel />
            </AccordionContent>
          </AccordionItem>

          {/* Search */}
          <AccordionItem value="search" className="border-b">
            <AccordionTrigger className="px-4 py-3 hover:no-underline hover-elevate">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Search className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                <span>Search</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-0">
              <SearchPanel />
            </AccordionContent>
          </AccordionItem>

          {/* Bookmarks */}
          <AccordionItem value="bookmarks">
            <AccordionTrigger className="px-4 py-3 hover:no-underline hover-elevate">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Bookmark className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                <span>Bookmarks</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-0">
              <BookmarksPanel />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Add Character Dialog */}
      <Dialog open={showCharacterDialog} onOpenChange={setShowCharacterDialog}>
        <DialogContent data-testid="dialog-add-character">
          <DialogHeader>
            <DialogTitle>Add New Character</DialogTitle>
            <DialogDescription>
              Create a new character for your screenplay.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="character-name">Name</Label>
              <Input
                id="character-name"
                data-testid="input-character-name"
                placeholder="e.g., JOHN DOE"
                value={newCharacterName}
                onChange={(e) => setNewCharacterName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="character-description">Description</Label>
              <Textarea
                id="character-description"
                data-testid="input-character-description"
                placeholder="Brief character description..."
                value={newCharacterDesc}
                onChange={(e) => setNewCharacterDesc(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCharacterDialog(false)}
              data-testid="button-cancel-character"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveCharacter}
              data-testid="button-save-character"
            >
              Add Character
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Scene Dialog */}
      <Dialog open={showSceneDialog} onOpenChange={setShowSceneDialog}>
        <DialogContent data-testid="dialog-add-scene">
          <DialogHeader>
            <DialogTitle>Add New Scene</DialogTitle>
            <DialogDescription>
              Create a new scene for your screenplay.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="scene-title">Scene Heading</Label>
              <Input
                id="scene-title"
                data-testid="input-scene-title"
                placeholder="e.g., INT. COFFEE SHOP - DAY"
                value={newSceneTitle}
                onChange={(e) => setNewSceneTitle(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowSceneDialog(false)}
              data-testid="button-cancel-scene"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveScene}
              data-testid="button-save-scene"
            >
              Add Scene
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
