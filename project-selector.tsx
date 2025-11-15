import { useState } from 'react';
import { useProject } from '@/lib/project-context';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { ChevronDown, Plus, FileText, Trash2, Edit, LogOut, User } from 'lucide-react';
import type { Project } from '@shared/schema';

export function ProjectSelector() {
  const { currentProject, projects, isLoading: projectsLoading, isAuthError, setCurrentProject, createProject, deleteProject, updateProject } = useProject();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [renameTitle, setRenameTitle] = useState('');
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleCreateProject() {
    if (!newProjectTitle.trim()) {
      toast({
        title: 'Title required',
        description: 'Please enter a project title',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      await createProject(newProjectTitle.trim());
      toast({
        title: 'Project created',
        description: `"${newProjectTitle}" has been created successfully`,
      });
      setShowCreateDialog(false);
      setNewProjectTitle('');
    } catch (error: any) {
      toast({
        title: 'Failed to create project',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRenameProject() {
    if (!currentProject || !renameTitle.trim()) return;

    setIsLoading(true);
    try {
      await updateProject(currentProject.id, { title: renameTitle.trim() });
      toast({
        title: 'Project renamed',
        description: `Project renamed to "${renameTitle}"`,
      });
      setShowRenameDialog(false);
      setRenameTitle('');
    } catch (error: any) {
      toast({
        title: 'Failed to rename project',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDeleteProject() {
    if (!projectToDelete) return;

    setIsLoading(true);
    try {
      await deleteProject(projectToDelete.id);
      toast({
        title: 'Project deleted',
        description: `"${projectToDelete.title}" has been deleted`,
      });
      setShowDeleteDialog(false);
      setProjectToDelete(null);
    } catch (error: any) {
      toast({
        title: 'Failed to delete project',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  function openRenameDialog() {
    if (currentProject) {
      setRenameTitle(currentProject.title);
      setShowRenameDialog(true);
    }
  }

  function openDeleteDialog(project: Project) {
    setProjectToDelete(project);
    setShowDeleteDialog(true);
  }

  return (
    <>
      <div className="flex items-center gap-2 px-4 py-3 border-b">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              className="flex-1 justify-between hover-elevate" 
              disabled={projectsLoading}
              data-testid="button-project-selector"
            >
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="h-4 w-4 text-violet-600 dark:text-violet-400 flex-shrink-0" />
                <span className="font-medium truncate">
                  {projectsLoading ? 'Loading...' : (currentProject?.title || 'No project selected')}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 ml-2 flex-shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            <div className="px-2 py-1.5 text-xs text-muted-foreground">
              Your Projects
            </div>
            {projectsLoading ? (
              <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                Loading projects...
              </div>
            ) : projects.length === 0 ? (
              <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                No projects yet. Create one to get started!
              </div>
            ) : (
              projects.map((project) => (
              <DropdownMenuItem
                key={project.id}
                onClick={() => setCurrentProject(project)}
                className="flex items-center justify-between gap-2"
                data-testid={`project-item-${project.id}`}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <FileText className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">{project.title}</span>
                </div>
                {currentProject?.id === project.id && (
                  <div className="h-2 w-2 rounded-full bg-violet-600 dark:bg-violet-400 flex-shrink-0" />
                )}
              </DropdownMenuItem>
              ))
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => setShowCreateDialog(true)} 
              disabled={isAuthError}
              data-testid="menu-new-project"
            >
              <Plus className="h-4 w-4 mr-2 text-green-600 dark:text-green-400" />
              New Project
            </DropdownMenuItem>
            {currentProject && (
              <>
                <DropdownMenuItem 
                  onClick={openRenameDialog} 
                  disabled={isAuthError}
                  data-testid="menu-rename-project"
                >
                  <Edit className="h-4 w-4 mr-2 text-blue-600 dark:text-blue-400" />
                  Rename Project
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => openDeleteDialog(currentProject)}
                  disabled={isAuthError}
                  className="text-red-600 dark:text-red-400"
                  data-testid="menu-delete-project"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Project
                </DropdownMenuItem>
              </>
            )}
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5 text-xs text-muted-foreground">
              Account
            </div>
            <DropdownMenuItem disabled>
              <User className="h-4 w-4 mr-2" />
              {user?.email}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={logout} data-testid="menu-logout">
              <LogOut className="h-4 w-4 mr-2 text-red-600 dark:text-red-400" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent data-testid="dialog-create-project">
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription>
              Start a new screenplay project
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="project-title">Project Title</Label>
              <Input
                id="project-title"
                placeholder="Enter project title..."
                value={newProjectTitle}
                onChange={(e) => setNewProjectTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
                data-testid="input-project-title"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)} data-testid="button-cancel-create">
              Cancel
            </Button>
            <Button onClick={handleCreateProject} disabled={isLoading} data-testid="button-confirm-create">
              {isLoading ? 'Creating...' : 'Create Project'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showRenameDialog} onOpenChange={setShowRenameDialog}>
        <DialogContent data-testid="dialog-rename-project">
          <DialogHeader>
            <DialogTitle>Rename Project</DialogTitle>
            <DialogDescription>
              Enter a new name for this project
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rename-title">Project Title</Label>
              <Input
                id="rename-title"
                placeholder="Enter new title..."
                value={renameTitle}
                onChange={(e) => setRenameTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleRenameProject()}
                data-testid="input-rename-title"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRenameDialog(false)} data-testid="button-cancel-rename">
              Cancel
            </Button>
            <Button onClick={handleRenameProject} disabled={isLoading} data-testid="button-confirm-rename">
              {isLoading ? 'Renaming...' : 'Rename'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent data-testid="dialog-delete-project">
          <DialogHeader>
            <DialogTitle>Delete Project</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{projectToDelete?.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)} data-testid="button-cancel-delete">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteProject} disabled={isLoading} data-testid="button-confirm-delete">
              {isLoading ? 'Deleting...' : 'Delete Project'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
