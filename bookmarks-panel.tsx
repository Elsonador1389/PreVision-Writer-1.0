import { Bookmark, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { Bookmark as BookmarkType } from "@shared/schema";
import { useProject } from "@/lib/project-context";
import { useScreenplay } from "@/lib/screenplay-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export function BookmarksPanel() {
  const { currentProject } = useProject();
  const { elements } = useScreenplay();
  const { toast } = useToast();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState("");
  const [selectedElementId, setSelectedElementId] = useState("");

  const { data: bookmarks = [], isLoading } = useQuery<BookmarkType[]>({
    queryKey: ['/api/projects', currentProject?.id, 'bookmarks'],
    enabled: !!currentProject?.id,
  });

  const addMutation = useMutation({
    mutationFn: async (data: { project_id: string; element_id: string; note: string }) => {
      return await apiRequest('POST', '/api/bookmarks', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', currentProject?.id, 'bookmarks'] });
      setShowAddDialog(false);
      setBookmarkNote("");
      setSelectedElementId("");
      toast({ title: "Bookmark Added", description: "Your bookmark has been saved." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add bookmark.", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/bookmarks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', currentProject?.id, 'bookmarks'] });
      toast({ title: "Bookmark Deleted", description: "Bookmark removed successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete bookmark.", variant: "destructive" });
    }
  });

  const handleAddBookmark = () => {
    if (!currentProject) {
      toast({ 
        title: "No Project", 
        description: "Please select a project first.",
        variant: "destructive" 
      });
      return;
    }
    if (elements.length === 0) {
      toast({ 
        title: "No Elements", 
        description: "Please add screenplay elements before bookmarking.",
        variant: "destructive" 
      });
      return;
    }
    if (isLoading) {
      toast({ 
        title: "Please Wait", 
        description: "Loading screenplay data...",
        variant: "destructive" 
      });
      return;
    }
    setSelectedElementId(elements[0].id);
    setShowAddDialog(true);
  };

  const handleSaveBookmark = () => {
    if (!currentProject || !selectedElementId) return;
    
    addMutation.mutate({
      project_id: currentProject.id,
      element_id: selectedElementId,
      note: bookmarkNote.trim() || "Important moment"
    });
  };

  const handleDeleteBookmark = (id: string) => {
    deleteMutation.mutate(id);
  };

  const displayBookmarks = bookmarks;

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-500/5">
          <Bookmark className="h-5 w-5 text-amber-600 dark:text-amber-400" />
        </div>
        <div>
          <h3 className="font-semibold text-sm">Bookmarks</h3>
          <p className="text-xs text-muted-foreground">{displayBookmarks.length} marked moments</p>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8">
          <div className="inline-flex p-4 rounded-full bg-gradient-to-br from-amber-500/10 to-amber-500/5 mb-3">
            <Bookmark className="h-8 w-8 text-amber-600 dark:text-amber-400 animate-pulse" />
          </div>
          <p className="text-sm text-muted-foreground">
            Loading bookmarks...
          </p>
        </div>
      ) : displayBookmarks.length === 0 ? (
        <div className="text-center py-8">
          <div className="inline-flex p-4 rounded-full bg-gradient-to-br from-amber-500/10 to-amber-500/5 mb-3">
            <Bookmark className="h-8 w-8 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            No bookmarks
          </p>
          <p className="text-xs text-muted-foreground">
            Add bookmarks to mark important scenes
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {displayBookmarks.map((bookmark, index) => (
            <Card
              key={bookmark.id}
              className="p-3 hover-elevate transition-all duration-200 bg-gradient-to-br from-amber-500/5 to-transparent border-amber-500/20"
              data-testid={`bookmark-${bookmark.id}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  <div className="h-6 w-6 rounded-full bg-amber-500/20 flex items-center justify-center">
                    <Bookmark className="h-3 w-3 text-amber-600 dark:text-amber-400 fill-current" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                      Element {bookmark.element_id}
                    </p>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">Bookmark #{index + 1}</span>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">{bookmark.note || 'No note'}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 -mt-1 -mr-1"
                  onClick={() => handleDeleteBookmark(bookmark.id)}
                  disabled={deleteMutation.isPending}
                  data-testid={`button-delete-bookmark-${bookmark.id}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Button
        variant="outline"
        className="w-full bg-gradient-to-r from-amber-500/10 to-transparent hover:from-amber-500/20 border-amber-500/30"
        onClick={handleAddBookmark}
        disabled={addMutation.isPending || isLoading || elements.length === 0}
        data-testid="button-add-bookmark"
      >
        <Plus className="h-4 w-4 mr-2" />
        Add Bookmark
      </Button>

      {/* Add Bookmark Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent data-testid="dialog-add-bookmark">
          <DialogHeader>
            <DialogTitle>Add Bookmark</DialogTitle>
            <DialogDescription>
              Mark an important moment in your screenplay
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="element">Element</Label>
              <select
                id="element"
                className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
                value={selectedElementId}
                onChange={(e) => setSelectedElementId(e.target.value)}
                disabled={elements.length === 0}
                data-testid="select-element"
              >
                {elements.length === 0 ? (
                  <option value="">No elements available</option>
                ) : (
                  elements.map((el, index) => (
                    <option 
                      key={el.id} 
                      value={el.id}
                      data-testid={`option-element-${index}`}
                    >
                      {el.type}: {el.content.substring(0, 40)}{el.content.length > 40 ? '...' : ''}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="note">Note (optional)</Label>
              <Textarea
                id="note"
                placeholder="Add a note about this moment..."
                value={bookmarkNote}
                onChange={(e) => setBookmarkNote(e.target.value)}
                data-testid="input-bookmark-note"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowAddDialog(false)}
              disabled={addMutation.isPending}
              data-testid="button-cancel-bookmark"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveBookmark}
              disabled={addMutation.isPending}
              data-testid="button-save-bookmark"
            >
              {addMutation.isPending ? 'Adding...' : 'Add Bookmark'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
