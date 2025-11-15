import { FileText, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProject } from "@/lib/project-context";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface TitlePageEditorProps {
  onClose?: () => void;
}

export function TitlePageEditor({ onClose }: TitlePageEditorProps = {}) {
  const { currentProject, updateProject } = useProject();
  const { toast } = useToast();
  
  const [title, setTitle] = useState(currentProject?.title || "");
  const [author, setAuthor] = useState(currentProject?.author || "");
  const [contact, setContact] = useState(currentProject?.contact || "");
  const [basedOn, setBasedOn] = useState(currentProject?.based_on || "");
  const [draftNumber, setDraftNumber] = useState(currentProject?.draft_number || "");
  const [draftDate, setDraftDate] = useState(currentProject?.draft_date || "");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (currentProject) {
      setTitle(currentProject.title || "");
      setAuthor(currentProject.author || "");
      setContact(currentProject.contact || "");
      setBasedOn(currentProject.based_on || "");
      setDraftNumber(currentProject.draft_number || "");
      setDraftDate(currentProject.draft_date || "");
    } else {
      setTitle("");
      setAuthor("");
      setContact("");
      setBasedOn("");
      setDraftNumber("");
      setDraftDate("");
    }
  }, [currentProject]);

  const handleSave = async () => {
    if (!currentProject) return;

    setIsSaving(true);
    try {
      await updateProject(currentProject.id, {
        title,
        author,
        contact,
        based_on: basedOn,
        draft_number: draftNumber,
        draft_date: draftDate,
      });

      toast({
        title: "Title Page Updated",
        description: "Your title page information has been saved",
      });
      
      // Close dialog if onClose callback provided
      if (onClose) {
        onClose();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update title page",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!currentProject) {
    return (
      <div className="text-center py-8 text-sm text-muted-foreground">
        <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>No project selected</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          <h3 className="font-semibold text-sm">Title Page</h3>
        </div>
        <Button
          size="sm"
          variant="default"
          className="h-7 px-2"
          onClick={handleSave}
          disabled={isSaving}
          data-testid="button-save-title-page"
        >
          <Save className="h-3.5 w-3.5 mr-1" />
          {isSaving ? "Saving..." : "Save"}
        </Button>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="title" className="text-xs">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter screenplay title"
            className="h-8 text-sm"
            data-testid="input-title"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="author" className="text-xs">Written by</Label>
          <Input
            id="author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Author name"
            className="h-8 text-sm"
            data-testid="input-author"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="contact" className="text-xs">Contact</Label>
          <Input
            id="contact"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Contact information"
            className="h-8 text-sm"
            data-testid="input-contact"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="basedOn" className="text-xs">Based on</Label>
          <Input
            id="basedOn"
            value={basedOn}
            onChange={(e) => setBasedOn(e.target.value)}
            placeholder="Source material (optional)"
            className="h-8 text-sm"
            data-testid="input-based-on"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            <Label htmlFor="draftNumber" className="text-xs">Draft</Label>
            <Input
              id="draftNumber"
              value={draftNumber}
              onChange={(e) => setDraftNumber(e.target.value)}
              placeholder="1st, 2nd, etc."
              className="h-8 text-sm"
              data-testid="input-draft-number"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="draftDate" className="text-xs">Date</Label>
            <Input
              id="draftDate"
              value={draftDate}
              onChange={(e) => setDraftDate(e.target.value)}
              placeholder="MM/DD/YYYY"
              className="h-8 text-sm"
              data-testid="input-draft-date"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
