import { useProject } from "@/lib/project-context";
import { useQuery } from "@tanstack/react-query";
import { getAuthToken } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, Users, Package, FileText, Clock } from "lucide-react";
import type { ScreenplayElement } from "@shared/schema";

export default function ScriptReportsPage() {
  const { currentProject } = useProject();

  const { data: elements = [], isLoading } = useQuery<ScreenplayElement[]>({
    queryKey: ['/api/projects', currentProject?.id, 'elements'],
    enabled: !!currentProject,
    queryFn: async () => {
      const token = getAuthToken();
      const response = await fetch(`/api/projects/${currentProject?.id}/elements`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch elements');
      return response.json();
    }
  });

  const locations = extractLocations(elements);
  const characters = extractCharacters(elements);
  const props = extractProps(elements);
  const stats = calculateStats(elements);

  if (isLoading) {
    return <div className="p-8 text-center">Loading reports...</div>;
  }

  if (!currentProject) {
    return <div className="p-8 text-center">No project selected</div>;
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Script Reports</h1>
        <p className="text-muted-foreground">Analysis and statistics for {currentProject.title}</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Scenes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.sceneCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Page Count</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pageCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Est. Runtime</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.runtime} min</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Characters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{characters.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Reports */}
      <Tabs defaultValue="locations">
        <TabsList>
          <TabsTrigger value="locations"><MapPin className="h-4 w-4 mr-2" />Locations</TabsTrigger>
          <TabsTrigger value="characters"><Users className="h-4 w-4 mr-2" />Characters</TabsTrigger>
          <TabsTrigger value="props"><Package className="h-4 w-4 mr-2" />Props</TabsTrigger>
          <TabsTrigger value="breakdown"><FileText className="h-4 w-4 mr-2" />Breakdown</TabsTrigger>
        </TabsList>

        <TabsContent value="locations" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Location Breakdown</CardTitle>
              <CardDescription>{locations.length} unique locations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {locations.map((loc, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="flex items-center gap-3">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{loc.name}</span>
                      <span className="text-xs text-muted-foreground">{loc.type}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{loc.count} scenes</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="characters" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Character Dialogue Count</CardTitle>
              <CardDescription>{characters.length} characters</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {characters.map((char, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="flex items-center gap-3">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{char.name}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{char.dialogueCount} lines</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="props" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Props & Objects</CardTitle>
              <CardDescription>Items mentioned in action lines</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {props.map((prop, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b last:border-0">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    <span>{prop}</span>
                  </div>
                ))}
                {props.length === 0 && (
                  <p className="text-muted-foreground text-sm">No props detected yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="breakdown" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Script Breakdown</CardTitle>
              <CardDescription>Detailed statistics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Elements:</span>
                <span className="font-medium">{elements.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Action Lines:</span>
                <span className="font-medium">{elements.filter(e => e.type === 'action').length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Dialogue Lines:</span>
                <span className="font-medium">{elements.filter(e => e.type === 'dialogue').length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Scene Headings:</span>
                <span className="font-medium">{elements.filter(e => e.type === 'scene_heading').length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Estimated Runtime:</span>
                <span className="font-medium flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {stats.runtime} minutes
                </span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function extractLocations(elements: ScreenplayElement[]) {
  const locationMap = new Map<string, { name: string; type: string; count: number }>();
  
  elements.filter(e => e.type === 'scene_heading').forEach(scene => {
    const match = scene.content.match(/^(INT|EXT|INT\/EXT|I\/E)\.?\s+(.+?)\s*-\s*(.+)$/i);
    if (match) {
      const type = match[1].toUpperCase();
      const location = match[2].trim();
      const key = `${type}.${location}`;
      
      if (locationMap.has(key)) {
        locationMap.get(key)!.count++;
      } else {
        locationMap.set(key, { name: location, type, count: 1 });
      }
    }
  });

  return Array.from(locationMap.values()).sort((a, b) => b.count - a.count);
}

function extractCharacters(elements: ScreenplayElement[]) {
  const characterMap = new Map<string, { name: string; dialogueCount: number }>();

  elements.filter(e => e.type === 'character').forEach((char, i) => {
    const name = char.content.replace(/\(.*?\)/g, '').trim();
    const nextElement = elements[i + 1];
    
    if (nextElement && nextElement.type === 'dialogue') {
      if (characterMap.has(name)) {
        characterMap.get(name)!.dialogueCount++;
      } else {
        characterMap.set(name, { name, dialogueCount: 1 });
      }
    }
  });

  return Array.from(characterMap.values()).sort((a, b) => b.dialogueCount - a.dialogueCount);
}

function extractProps(elements: ScreenplayElement[]) {
  const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for']);
  const props = new Set<string>();

  elements.filter(e => e.type === 'action').forEach(action => {
    const words = action.content.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
    words.forEach(word => {
      if (!commonWords.has(word) && Math.random() > 0.95) {
        props.add(word);
      }
    });
  });

  return Array.from(props).slice(0, 20);
}

function calculateStats(elements: ScreenplayElement[]) {
  const sceneCount = elements.filter(e => e.type === 'scene_heading').length;
  const pageCount = Math.ceil(elements.length / 55);
  const runtime = pageCount;

  return { sceneCount, pageCount, runtime };
}
