import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SCREENPLAY_TEMPLATES } from "@/lib/templates";
import { FileText, Check, Trash2 } from "lucide-react";
import type { CustomTemplate } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface TemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (templateId: string, isCustom?: boolean, customTemplate?: any) => void;
}

export function TemplateDialog({ open, onOpenChange, onSelect }: TemplateDialogProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [isCustomSelected, setIsCustomSelected] = useState(false);
  const { toast } = useToast();

  const { data: customTemplates = [] } = useQuery<CustomTemplate[]>({
    queryKey: ['/api/custom-templates'],
    enabled: open,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/custom-templates/${id}`);
    },
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ['/api/custom-templates'] });
      toast({ title: "Success", description: "Template deleted" });
      if (selected === deletedId && isCustomSelected) {
        setSelected(null);
        setIsCustomSelected(false);
      }
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete template", variant: "destructive" });
    }
  });

  const handleConfirm = () => {
    if (selected) {
      const customTemplate = isCustomSelected 
        ? customTemplates.find(t => t.id === selected)
        : undefined;
      onSelect(selected, isCustomSelected, customTemplate);
      onOpenChange(false);
      setSelected(null);
      setIsCustomSelected(false);
    }
  };

  const handleSelectPredefined = (id: string) => {
    setSelected(id);
    setIsCustomSelected(false);
  };

  const handleSelectCustom = (id: string) => {
    setSelected(id);
    setIsCustomSelected(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Choose a Template</DialogTitle>
          <DialogDescription>
            Start with a pre-made template or use your custom templates
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="predefined" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="predefined">Predefined</TabsTrigger>
            <TabsTrigger value="custom">My Templates</TabsTrigger>
          </TabsList>

          <TabsContent value="predefined" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SCREENPLAY_TEMPLATES.map((template) => (
                <Card
                  key={template.id}
                  className={`p-4 cursor-pointer hover-elevate transition-all ${
                    selected === template.id && !isCustomSelected ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => handleSelectPredefined(template.id)}
                  data-testid={`template-${template.id}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      <h3 className="font-semibold">{template.name}</h3>
                    </div>
                    {selected === template.id && !isCustomSelected && (
                      <Check className="h-5 w-5 text-primary" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {template.description}
                  </p>
                  <div className="text-xs text-muted-foreground">
                    {template.elements.length} elements
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="custom" className="mt-4">
            {customTemplates.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">No custom templates yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Save your current screenplay as a template to reuse it later
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customTemplates.map((template) => (
                  <Card
                    key={template.id}
                    className={`p-4 cursor-pointer hover-elevate transition-all ${
                      selected === template.id && isCustomSelected ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => handleSelectCustom(template.id)}
                    data-testid={`custom-template-${template.id}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                        <h3 className="font-semibold truncate">{template.name}</h3>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {selected === template.id && isCustomSelected && (
                          <Check className="h-5 w-5 text-primary" />
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteMutation.mutate(template.id);
                          }}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-template-${template.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {template.description && (
                      <p className="text-sm text-muted-foreground mb-2">
                        {template.description}
                      </p>
                    )}
                    <div className="text-xs text-muted-foreground">
                      {template.elements.length} elements • {template.format.name}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 mt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel-template"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selected}
            data-testid="button-apply-template"
          >
            Apply Template
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
