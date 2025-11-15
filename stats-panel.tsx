import { BarChart3, FileText, Users, MessageSquare, Clock, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  gradient?: string;
  iconBg?: string;
}

function StatItem({ icon, label, value, gradient, iconBg }: StatItemProps) {
  return (
    <Card className={`p-4 hover-elevate smooth-transition ${gradient ? `bg-gradient-to-br ${gradient}` : ''}`}>
      <div className="flex items-center gap-3">
        <div className={`p-2.5 rounded-lg ${iconBg || 'bg-primary/10'}`}>
          {icon}
        </div>
        <div className="flex-1">
          <p className="text-2xl font-bold" data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>
            {value}
          </p>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
        </div>
      </div>
    </Card>
  );
}

export function StatsPanel() {
  //todo: remove mock functionality
  const stats = {
    pageCount: 42,
    sceneCount: 18,
    characterCount: 12,
    dialogueRatio: 45,
    estimatedRuntime: "42 min",
    dialoguePages: 19,
    actionPages: 23,
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
          <BarChart3 className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-sm">Screenplay Statistics</h3>
          <p className="text-xs text-muted-foreground">Real-time analysis</p>
        </div>
      </div>

      <div className="grid gap-3">
        <StatItem
          icon={<FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />}
          label="Total Pages"
          value={stats.pageCount}
          gradient="from-blue-500/5 to-transparent"
          iconBg="bg-blue-500/10"
        />
        <StatItem
          icon={<BarChart3 className="h-5 w-5 text-purple-600 dark:text-purple-400" />}
          label="Scenes"
          value={stats.sceneCount}
          gradient="from-purple-500/5 to-transparent"
          iconBg="bg-purple-500/10"
        />
        <StatItem
          icon={<Users className="h-5 w-5 text-green-600 dark:text-green-400" />}
          label="Characters"
          value={stats.characterCount}
          gradient="from-green-500/5 to-transparent"
          iconBg="bg-green-500/10"
        />
        <StatItem
          icon={<Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />}
          label="Estimated Runtime"
          value={stats.estimatedRuntime}
          gradient="from-amber-500/5 to-transparent"
          iconBg="bg-amber-500/10"
        />
      </div>

      <Card className="p-4 bg-gradient-to-br from-primary/5 via-transparent to-primary/5">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare className="h-4 w-4 text-primary" />
          <h4 className="font-semibold text-sm">Dialogue vs Action</h4>
        </div>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Dialogue</span>
              <span className="font-semibold">{stats.dialoguePages} pages ({stats.dialogueRatio}%)</span>
            </div>
            <Progress value={stats.dialogueRatio} className="h-2" />
          </div>
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Action</span>
              <span className="font-semibold">{stats.actionPages} pages ({100 - stats.dialogueRatio}%)</span>
            </div>
            <Progress value={100 - stats.dialogueRatio} className="h-2" />
          </div>
        </div>
      </Card>

      <Card className="p-4 border-primary/30 bg-gradient-to-br from-primary/10 to-transparent">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary/20">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-1">Perfect Length</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your {stats.pageCount}-page screenplay is ideal for a short film.
              1 page = ~1 minute of screen time.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
