import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useScreenplay } from "@/lib/screenplay-context";
import type { ScreenplayElement } from "@shared/schema";

interface SaveTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  elements: ScreenplayElement[];
}

export function SaveTemplateDialog({ open, onOpenChange, elements }: SaveTemplateDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();
  const { activeFormat } = useScreenplay();

  const saveMutation = useMutation({
    mutationFn: async () => {
      const templateData = {
        name: name.trim(),
        description: description.trim() || undefined,
        elements: elements.map(el => ({
          type: el.type,
          content: el.content,
        })),
        format: {
          id: activeFormat.id,
          name: activeFormat.name,
          defaultElementCycle: activeFormat.defaultElementCycle,
          autoCapitalize: activeFormat.autoCapitalize,
          preferredRatios: activeFormat.preferredRatios,
        }
      };

      return await apiRequest('POST', '/api/custom-templates', templateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/custom-templates'] });
      toast({ title: "Success", description: "Template saved successfully" });
      setName("");
      setDescription("");
      onOpenChange(false);
    },
    onError: (error: any) => {
      const message = error?.message || "Failed to save template";
      toast({ title: "Error", description: message, variant: "destructive" });
    }
  });

  const handleSave = () => {
    if (!name.trim()) {
      toast({ title: "Error", description: "Template name is required", variant: "destructive" });
      return;
    }
    saveMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Save as Template</DialogTitle>
          <DialogDescription>
            Save your current screenplay as a reusable template
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="template-name">Template Name</Label>
            <Input
              id="template-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Action Scene Template"
              data-testid="input-template-name"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="template-description">Description (optional)</Label>
            <Textarea
              id="template-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this template is for..."
              rows={3}
              data-testid="input-template-description"
            />
          </div>

          <div className="text-sm text-muted-foreground">
            {elements.length} elements will be saved in this template
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel-save-template"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            data-testid="button-confirm-save-template"
          >
            {saveMutation.isPending ? "Saving..." : "Save Template"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
