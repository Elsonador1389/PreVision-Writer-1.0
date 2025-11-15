import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles, Film, Users, MessageSquare, Zap, Layout } from "lucide-react";
import { AIPanel } from "./ai-panel";

export function AIAssistantFAB() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("generate");

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-8 right-8 z-50">
        <Button
          size="lg"
          onClick={() => setIsOpen(true)}
          className="h-14 px-6 rounded-full shadow-lg hover:shadow-xl transition-all gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 pulse-glow"
          data-testid="button-ai-assistant-fab"
          aria-label="Open AI Assistant"
        >
          <Sparkles className="h-5 w-5" />
          <span className="font-medium hidden sm:inline">AI Assistant</span>
        </Button>
      </div>

      {/* AI Assistant Dialog with Tabs */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5 text-violet-600 dark:text-violet-400" />
              AI Writing Assistant
            </DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Choose an assistance mode to enhance your screenplay
            </p>
          </DialogHeader>
          
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <TabsList className="w-full justify-start rounded-none border-b bg-transparent px-6 h-auto py-0">
              <TabsTrigger 
                value="generate" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-violet-600 data-[state=active]:bg-transparent gap-2"
              >
                <Sparkles className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                Generate
              </TabsTrigger>
              <TabsTrigger 
                value="scenes" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-violet-600 data-[state=active]:bg-transparent gap-2"
              >
                <Film className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Scene Beats
              </TabsTrigger>
              <TabsTrigger 
                value="characters" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-violet-600 data-[state=active]:bg-transparent gap-2"
              >
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                Character Arc
              </TabsTrigger>
              <TabsTrigger 
                value="dialogue" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-violet-600 data-[state=active]:bg-transparent gap-2"
              >
                <MessageSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Dialogue
              </TabsTrigger>
              <TabsTrigger 
                value="action" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-violet-600 data-[state=active]:bg-transparent gap-2"
              >
                <Zap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                Action
              </TabsTrigger>
              <TabsTrigger 
                value="structure" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-violet-600 data-[state=active]:bg-transparent gap-2"
              >
                <Layout className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                Structure
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-hidden">
              <TabsContent value="generate" className="h-full m-0">
                <AIPanel />
              </TabsContent>
              
              <TabsContent value="scenes" className="h-full m-0 p-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Scene Beat Builder</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Get AI suggestions for emotional beats, pacing, and scene transitions
                    </p>
                  </div>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Film className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      Suggest next scene beat
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Film className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      Improve scene pacing
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Film className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      Add emotional depth
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="characters" className="h-full m-0 p-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Character Arc Deepener</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Develop character motivations, conflicts, and growth arcs
                    </p>
                  </div>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      Develop character backstory
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      Create character conflict
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      Define character arc
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="dialogue" className="h-full m-0 p-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Dialogue Polisher</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Refine dialogue for authenticity, subtext, and character voice
                    </p>
                  </div>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <MessageSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      Make dialogue more natural
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <MessageSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      Add subtext
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <MessageSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      Strengthen character voice
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="action" className="h-full m-0 p-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Action Punch-Up</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Enhance action descriptions for clarity and visual impact
                    </p>
                  </div>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Zap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                      Make action more visual
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Zap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                      Add tension to action
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Zap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                      Tighten action description
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="structure" className="h-full m-0 p-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Plot Structure Check</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Analyze story structure and get suggestions for plot improvements
                    </p>
                  </div>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Layout className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                      Analyze three-act structure
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Layout className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                      Check plot holes
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Layout className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                      Suggest plot points
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
}
