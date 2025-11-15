import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users, Package, Film } from "lucide-react";
import type { ScreenplayElement } from "@shared/schema";

interface ScriptReportsPanelProps {
  elements: ScreenplayElement[];
}

export function ScriptReportsPanel({ elements }: ScriptReportsPanelProps) {
  const reports = useMemo(() => {
    const locations = new Set<string>();
    const characters = new Set<string>();
    const props: string[] = [];
    
    elements.forEach(el => {
      // Extract locations from scene headings
      if (el.type === 'scene_heading') {
        const match = el.content.match(/^(INT\.|EXT\.)\s+(.+?)\s*-/i);
        if (match) {
          locations.add(match[2].trim());
        }
      }
      
      // Extract character names
      if (el.type === 'character') {
        const name = el.content.split('(')[0].trim(); // Remove parentheticals like (V.O.)
        characters.add(name);
      }
      
      // Extract props (simple version - look for capitalized items in action)
      if (el.type === 'action') {
        const words = el.content.split(/\s+/);
        words.forEach(word => {
          if (word.length > 3 && word[0] === word[0].toUpperCase() && 
              !word.match(/^(INT|EXT|THE|AND|BUT)/i)) {
            props.push(word.replace(/[.,!?]/g, ''));
          }
        });
      }
    });

    return {
      locations: Array.from(locations),
      characters: Array.from(characters),
      props: Array.from(new Set(props)).slice(0, 20), // Top 20 unique props
    };
  }, [elements]);

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
          <Film className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-sm">Script Reports</h3>
          <p className="text-xs text-muted-foreground">Production breakdown</p>
        </div>
      </div>

      {/* Locations */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <MapPin className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <h4 className="font-semibold text-sm">Locations ({reports.locations.length})</h4>
        </div>
        {reports.locations.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {reports.locations.map((loc, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                {loc}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">No locations found</p>
        )}
      </Card>

      {/* Characters */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Users className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          <h4 className="font-semibold text-sm">Characters ({reports.characters.length})</h4>
        </div>
        {reports.characters.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {reports.characters.map((char, i) => (
              <Badge key={i} variant="secondary" className="text-xs">
                {char}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">No characters found</p>
        )}
      </Card>

      {/* Props */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Package className="h-4 w-4 text-green-600 dark:text-green-400" />
          <h4 className="font-semibold text-sm">Potential Props</h4>
        </div>
        {reports.props.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {reports.props.map((prop, i) => (
              <Badge key={i} variant="outline" className="text-xs bg-green-500/5">
                {prop}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">No props identified</p>
        )}
      </Card>
    </div>
  );
}
