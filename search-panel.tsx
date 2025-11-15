import { useState, useMemo } from "react";
import { Search, X, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useScreenplay } from "@/lib/screenplay-context";

interface SearchResult {
  id: string;
  sceneNumber: number;
  sceneHeading: string;
  matchText: string;
  elementType: string;
  elementIndex: number;
}

const ELEMENT_TYPE_COLORS: Record<string, string> = {
  action: "bg-gray-500/10 text-gray-700 dark:text-gray-300 border-gray-500/30",
  dialogue: "bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/30",
  scene_heading: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30",
  character: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30",
  parenthetical: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  transition: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
};

export function SearchPanel() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const { elements, focusElement } = useScreenplay();

  const searchResults = useMemo<SearchResult[]>(() => {
    if (!searchQuery.trim()) return [];

    const query = searchQuery.toLowerCase();
    const results: SearchResult[] = [];
    let currentSceneHeading = "No Scene";
    let sceneNumber = 0;

    elements.forEach((element, index) => {
      if (element.type === 'scene_heading') {
        currentSceneHeading = element.content;
        sceneNumber++;
      }

      const matchesType = filterType === 'all' || element.type === filterType;
      const matchesQuery = element.content.toLowerCase().includes(query);

      if (matchesType && matchesQuery) {
        const startIndex = element.content.toLowerCase().indexOf(query);
        const contextStart = Math.max(0, startIndex - 20);
        const contextEnd = Math.min(element.content.length, startIndex + query.length + 40);
        
        let matchText = element.content.substring(contextStart, contextEnd);
        if (contextStart > 0) matchText = '...' + matchText;
        if (contextEnd < element.content.length) matchText = matchText + '...';

        results.push({
          id: element.id,
          sceneNumber,
          sceneHeading: currentSceneHeading,
          matchText,
          elementType: element.type,
          elementIndex: index,
        });
      }
    });

    return results;
  }, [searchQuery, filterType, elements]);

  const handleResultClick = (elementIndex: number) => {
    focusElement(elementIndex);
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
          <Search className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-sm">Search</h3>
          <p className="text-xs text-muted-foreground">Quick search through screenplay</p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search screenplay..."
            className="pl-9 pr-9 bg-card/50"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              console.log("Searching:", e.target.value);
            }}
            data-testid="input-search"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
              onClick={() => setSearchQuery("")}
              data-testid="button-clear-search"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="h-8 text-xs bg-card/50">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="scene_heading">Scene Headings</SelectItem>
              <SelectItem value="action">Action</SelectItem>
              <SelectItem value="dialogue">Dialogue</SelectItem>
              <SelectItem value="character">Characters</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        {searchResults.length > 0 ? (
          <>
            <div className="text-xs text-muted-foreground px-1 mb-2">
              {searchResults.length} result{searchResults.length !== 1 ? 's' : ''}
            </div>
            {searchResults.map((result) => (
              <button
                key={result.id}
                className="w-full text-left p-3 rounded-lg border hover-elevate active-elevate-2 transition-all duration-200 bg-card/50"
                onClick={() => handleResultClick(result.elementIndex)}
                data-testid={`button-result-${result.id}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="font-bold text-xs text-primary">{result.sceneNumber}</span>
                  </div>
                  <Badge 
                    variant="secondary" 
                    className={`text-xs border ${ELEMENT_TYPE_COLORS[result.elementType] || 'bg-gray-500/10'}`}
                  >
                    {result.elementType.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-1 font-semibold">
                  {result.sceneHeading}
                </p>
                <p className="text-sm leading-relaxed">{result.matchText}</p>
              </button>
            ))}
          </>
        ) : searchQuery ? (
          <div className="text-center py-8">
            <div className="inline-flex p-4 rounded-full bg-muted/50 mb-3">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No results</p>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="inline-flex p-4 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 mb-3">
              <Search className="h-8 w-8 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">
              Enter a search term
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
