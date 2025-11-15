import { useState } from "react";
import {
  Film,
  Users,
  Sparkles,
  Bookmark,
  Search,
  BarChart3,
  Plus,
  FileText,
  Save,
  Clock,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { SceneCard } from "./scene-card";
import { CharacterItem } from "./character-item";
import { AIPanel } from "./ai-panel";
import { SearchPanel } from "./search-panel";
import { BookmarksPanel } from "./bookmarks-panel";
import { StatsPanel } from "./stats-panel";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

type SidebarView = "scenes" | "characters" | "ai" | "search" | "bookmarks" | "stats";

export function AppSidebar() {
  const [activeView, setActiveView] = useState<SidebarView>("scenes");
  const [activeScene, setActiveScene] = useState("1");

  //todo: remove mock functionality
  const mockScenes = [
    { id: "1", number: 1, heading: "INT. COFFEE SHOP - DAY", elements: [], pageLength: 2.5 },
    { id: "2", number: 2, heading: "EXT. PARK - SUNSET", elements: [], pageLength: 1.8 },
    { id: "3", number: 3, heading: "INT. SARAH'S APARTMENT - NIGHT", elements: [], pageLength: 3.2 },
    { id: "4", number: 4, heading: "INT. OFFICE - DAY", elements: [], pageLength: 2.1 },
  ];

  const mockCharacters = [
    { id: "1", name: "SARAH", dialogueCount: 45, scenesAppeared: 12 },
    { id: "2", name: "MIKE", dialogueCount: 38, scenesAppeared: 10 },
    { id: "3", name: "DETECTIVE GARCIA", dialogueCount: 22, scenesAppeared: 6 },
  ];

  const menuItems = [
    { id: "scenes" as SidebarView, icon: Film, label: "Scenes", badge: mockScenes.length },
    { id: "characters" as SidebarView, icon: Users, label: "Characters", badge: mockCharacters.length },
    { id: "ai" as SidebarView, icon: Sparkles, label: "AI Assistant", new: true },
    { id: "search" as SidebarView, icon: Search, label: "Search" },
    { id: "bookmarks" as SidebarView, icon: Bookmark, label: "Bookmarks" },
    { id: "stats" as SidebarView, icon: BarChart3, label: "Statistics" },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="border-b p-4 bg-gradient-to-br from-primary/5 to-transparent">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-lg shadow-primary/20">
            <FileText className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-sm truncate" data-testid="text-project-title">
              Untitled Screenplay
            </h2>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-medium">42 pages</span>
              <span>•</span>
              <span className="font-medium">18 scenes</span>
            </div>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider">
            Tools
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    onClick={() => setActiveView(item.id)}
                    isActive={activeView === item.id}
                    data-testid={`button-nav-${item.id}`}
                    className="relative"
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <Badge variant="secondary" className="ml-auto text-xs h-5 px-1.5">
                        {item.badge}
                      </Badge>
                    )}
                    {item.new && (
                      <Badge variant="default" className="ml-auto text-xs h-5 px-1.5 bg-gradient-to-r from-primary to-primary/80">
                        New
                      </Badge>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <Separator className="my-2" />

        <ScrollArea className="flex-1 px-2">
          {activeView === "scenes" && (
            <div className="space-y-3 py-2">
              <div className="flex items-center justify-between px-2 mb-2">
                <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Scene Manager
                </h3>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0"
                  onClick={() => console.log("Add scene")}
                  data-testid="button-add-scene"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {mockScenes.map((scene) => (
                <SceneCard
                  key={scene.id}
                  scene={scene}
                  isActive={activeScene === scene.id}
                  onClick={() => setActiveScene(scene.id)}
                />
              ))}
            </div>
          )}

          {activeView === "characters" && (
            <div className="space-y-2 py-2">
              <div className="flex items-center justify-between px-2 mb-2">
                <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Characters
                </h3>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0"
                  onClick={() => console.log("Add character")}
                  data-testid="button-add-character"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {mockCharacters.map((character) => (
                <CharacterItem
                  key={character.id}
                  character={character}
                  onClick={() => console.log("Character clicked:", character.name)}
                />
              ))}
            </div>
          )}

          {activeView === "ai" && <AIPanel />}
          {activeView === "search" && <SearchPanel />}
          {activeView === "bookmarks" && <BookmarksPanel />}
          {activeView === "stats" && <StatsPanel />}
        </ScrollArea>
      </SidebarContent>

      <SidebarFooter className="border-t p-3 bg-gradient-to-br from-muted/30 to-transparent">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>Auto-saved</span>
          <span>•</span>
          <span className="font-medium">just now</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
