import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Replace, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FindReplaceDialogProps {
  open: boolean;
  onClose: () => void;
  content: string;
  onReplace: (searchTerm: string, replaceTerm: string, caseSensitive: boolean, replaceAll: boolean) => void;
}

export function FindReplaceDialog({ open, onClose, content, onReplace }: FindReplaceDialogProps) {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [replaceTerm, setReplaceTerm] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [matchCount, setMatchCount] = useState(0);

  const handleFind = () => {
    if (!searchTerm) {
      toast({ title: "Enter search term", variant: "destructive" });
      return;
    }

    const flags = caseSensitive ? 'g' : 'gi';
    const regex = new RegExp(searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags);
    const matches = content.match(regex);
    setMatchCount(matches?.length || 0);
    
    toast({
      title: `Found ${matches?.length || 0} matches`,
      description: searchTerm
    });
  };

  const handleReplace = (replaceAll: boolean) => {
    if (!searchTerm) {
      toast({ title: "Enter search term", variant: "destructive" });
      return;
    }

    onReplace(searchTerm, replaceTerm, caseSensitive, replaceAll);
    toast({
      title: replaceAll ? "All replaced" : "Replaced next",
      description: `"${searchTerm}" → "${replaceTerm}"`
    });
    
    if (replaceAll) {
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Find & Replace</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Find</label>
            <div className="flex gap-2">
              <Input
                placeholder="Search text..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-find"
              />
              <Button onClick={handleFind} size="icon" data-testid="button-find">
                <Search className="h-4 w-4" />
              </Button>
            </div>
            {matchCount > 0 && (
              <p className="text-xs text-muted-foreground mt-1">{matchCount} matches found</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Replace with</label>
            <Input
              placeholder="Replacement text..."
              value={replaceTerm}
              onChange={(e) => setReplaceTerm(e.target.value)}
              data-testid="input-replace"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="case-sensitive"
              checked={caseSensitive}
              onCheckedChange={(checked) => setCaseSensitive(checked as boolean)}
              data-testid="checkbox-case-sensitive"
            />
            <label htmlFor="case-sensitive" className="text-sm">Case sensitive</label>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => handleReplace(false)}
              variant="outline"
              className="flex-1"
              data-testid="button-replace-next"
            >
              <Replace className="h-4 w-4 mr-2" />
              Replace Next
            </Button>
            <Button
              onClick={() => handleReplace(true)}
              className="flex-1"
              data-testid="button-replace-all"
            >
              <ArrowRight className="h-4 w-4 mr-2" />
              Replace All
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
