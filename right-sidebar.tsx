import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft,
  ChevronRight,
  Clock,
  Palette,
  FileText,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Activity,
  BarChart3,
  Film
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useLayout } from "@/lib/layout-store";
import { useScreenplay } from "@/lib/screenplay-context";
import { ScriptReportsPanel } from "./script-reports-panel";
import { analyzeScreenplay, determineOverallTone } from "@/lib/screenplay-analyzers";

export function RightSidebar() {
  const { rightSidebarOpen, toggleRightSidebar } = useLayout();
  const { elements } = useScreenplay();
  const [openSections, setOpenSections] = useState({
    timeline: true,
    mood: true,
    notes: true,
    reports: true,
  });

  const stats = useMemo(() => analyzeScreenplay(elements), [elements]);
  const overallTone = useMemo(() => determineOverallTone(elements), [elements]);

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  if (!rightSidebarOpen) {
    return (
      <div className="border-l flex items-start p-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={toggleRightSidebar}
          data-testid="button-toggle-right-sidebar-open"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="w-80 border-l bg-card/30 backdrop-blur flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b">
        <h2 className="font-semibold text-sm">Screenplay Analytics</h2>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={toggleRightSidebar}
          data-testid="button-toggle-right-sidebar-close"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Timeline & Structure Analysis */}
        <Collapsible open={openSections.timeline}>
          <Card className="overflow-hidden">
            <CollapsibleTrigger
              onClick={() => toggleSection('timeline')}
              className="w-full p-3 flex items-center justify-between hover-elevate transition-colors"
            >
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <h3 className="font-semibold text-sm">Timeline & Structure</h3>
              </div>
              {openSections.timeline ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="p-3 pt-0 space-y-4">
                {/* Story Arc Visualization */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Story Arc</p>
                  <div className="relative h-32 border rounded-md bg-gradient-to-br from-primary/5 to-transparent p-3">
                    <svg className="w-full h-full" viewBox="0 0 300 100">
                      <path
                        d="M 10 90 Q 75 10, 150 50 T 290 10"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="none"
                        className="text-primary"
                      />
                      <circle cx="10" cy="90" r="4" fill="currentColor" className="text-green-500" />
                      <circle cx="150" cy="50" r="4" fill="currentColor" className="text-amber-500" />
                      <circle cx="290" cy="10" r="4" fill="currentColor" className="text-red-500" />
                    </svg>
                    <div className="absolute bottom-2 left-2">
                      <Badge variant="secondary" className="text-xs">Act I</Badge>
                    </div>
                    <div className="absolute bottom-2 right-2">
                      <Badge variant="secondary" className="text-xs">Act III</Badge>
                    </div>
                  </div>
                </div>

                {/* Screenplay Stats */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Statistics</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 rounded-md bg-muted/50 border">
                      <div className="flex items-center gap-1 mb-1">
                        <Clock className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                        <p className="text-xs text-muted-foreground">Runtime</p>
                      </div>
                      <p className="text-sm font-semibold">{stats.runtime} min</p>
                    </div>
                    <div className="p-2 rounded-md bg-muted/50 border">
                      <div className="flex items-center gap-1 mb-1">
                        <BarChart3 className="h-3 w-3 text-primary" />
                        <p className="text-xs text-muted-foreground">Scenes</p>
                      </div>
                      <p className="text-sm font-semibold">{stats.sceneCount}</p>
                    </div>
                    <div className="p-2 rounded-md bg-muted/50 border">
                      <div className="flex items-center gap-1 mb-1">
                        <FileText className="h-3 w-3 text-primary" />
                        <p className="text-xs text-muted-foreground">Pages</p>
                      </div>
                      <p className="text-sm font-semibold">{stats.pageCount}</p>
                    </div>
                    <div className="p-2 rounded-md bg-muted/50 border">
                      <div className="flex items-center gap-1 mb-1">
                        <Activity className="h-3 w-3 text-primary" />
                        <p className="text-xs text-muted-foreground">Words</p>
                      </div>
                      <p className="text-sm font-semibold">{stats.wordCount.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Act Breakdown */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Act Distribution</p>
                  <div className="space-y-2">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Act I (Setup)</span>
                        <span className="font-medium">{stats.actBreakdown.act1Pages} pages</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-green-500" style={{ width: `${stats.pageCount > 0 ? (stats.actBreakdown.act1Pages / stats.pageCount * 100) : 0}%` }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Act II (Confrontation)</span>
                        <span className="font-medium">{stats.actBreakdown.act2Pages} pages</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500" style={{ width: `${stats.pageCount > 0 ? (stats.actBreakdown.act2Pages / stats.pageCount * 100) : 0}%` }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Act III (Resolution)</span>
                        <span className="font-medium">{stats.actBreakdown.act3Pages} pages</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-red-500" style={{ width: `${stats.pageCount > 0 ? (stats.actBreakdown.act3Pages / stats.pageCount * 100) : 0}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pacing Analysis */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Pacing</p>
                  <div className="flex items-center justify-between p-2 rounded-md bg-muted/30 border">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-xs font-medium">Balanced</span>
                    </div>
                    <Badge variant="outline" className="text-xs">Good</Badge>
                  </div>
                </div>
              </div>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        {/* Mood & Tone Analyzer */}
        <Collapsible open={openSections.mood}>
          <Card className="overflow-hidden">
            <CollapsibleTrigger
              onClick={() => toggleSection('mood')}
              className="w-full p-3 flex items-center justify-between hover-elevate transition-colors"
            >
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                <h3 className="font-semibold text-sm">Mood & Tone Analysis</h3>
              </div>
              {openSections.mood ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="p-3 pt-0 space-y-4">
                {/* Overall Tone */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Overall Tone</p>
                  <div className="flex items-center gap-2 p-2 rounded-md bg-purple-500/10 border border-purple-500/20">
                    <Palette className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    <span className="text-sm font-semibold">{overallTone}</span>
                  </div>
                </div>

                {/* Emotional Composition */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Emotional Composition</p>
                  <div className="space-y-2">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Dramatic Tension</span>
                        <span className="font-medium">{stats.moodMetrics.dramaticTension}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-primary to-primary/60" style={{ width: `${stats.moodMetrics.dramaticTension}%` }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Suspense</span>
                        <span className="font-medium">{stats.moodMetrics.suspense}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-red-500 to-red-500/60" style={{ width: `${stats.moodMetrics.suspense}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dialogue vs Action Ratio */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Content Balance</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 rounded-md bg-blue-500/10 border border-blue-500/20">
                      <p className="text-xs text-muted-foreground mb-1">Dialogue</p>
                      <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{stats.moodMetrics.dialogueRatio}%</p>
                    </div>
                    <div className="p-2 rounded-md bg-purple-500/10 border border-purple-500/20">
                      <p className="text-xs text-muted-foreground mb-1">Action</p>
                      <p className="text-lg font-bold text-purple-600 dark:text-purple-400">{stats.moodMetrics.actionRatio}%</p>
                    </div>
                  </div>
                </div>

                {/* Genre Match */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Genre Indicators</p>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="secondary" className="text-xs">Thriller</Badge>
                    <Badge variant="secondary" className="text-xs">Drama</Badge>
                    <Badge variant="secondary" className="text-xs">Action</Badge>
                    <Badge variant="outline" className="text-xs">Mystery</Badge>
                  </div>
                </div>
              </div>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        {/* Script Reports */}
        <Collapsible open={openSections.reports}>
          <Card className="overflow-hidden">
            <CollapsibleTrigger
              onClick={() => toggleSection('reports')}
              className="w-full p-3 flex items-center justify-between hover-elevate transition-colors"
            >
              <div className="flex items-center gap-2">
                <Film className="h-4 w-4 text-green-600 dark:text-green-400" />
                <h3 className="font-semibold text-sm">Production Reports</h3>
              </div>
              {openSections.reports ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ScriptReportsPanel elements={elements} />
            </CollapsibleContent>
          </Card>
        </Collapsible>

        {/* Quick Notes */}
        <Collapsible open={openSections.notes}>
          <Card className="overflow-hidden">
            <CollapsibleTrigger
              onClick={() => toggleSection('notes')}
              className="w-full p-3 flex items-center justify-between hover-elevate transition-colors"
            >
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-semibold text-sm">Production Notes</h3>
              </div>
              {openSections.notes ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="p-3 pt-0">
                <textarea
                  className="w-full min-h-[100px] p-2 text-sm rounded-md border bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Add production notes, ideas, or reminders..."
                  data-testid="textarea-notes"
                />
              </div>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      </div>
    </div>
  );
}
