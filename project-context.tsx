import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from './queryClient';
import { getAuthToken, useAuth } from './auth-context';
import type { Project } from '@shared/schema';

interface ProjectContextType {
  currentProject: Project | null;
  projects: Project[];
  isLoading: boolean;
  isAuthError: boolean;
  setCurrentProject: (project: Project | null) => void;
  createProject: (title: string, metadata?: Partial<Project>) => Promise<Project>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  refreshProjects: () => Promise<void>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [isAuthError, setIsAuthError] = useState(false);
  const { logout } = useAuth();

  const { data: projects = [], isLoading, error, refetch } = useQuery<Project[]>({
    queryKey: ['/api/projects'],
    queryFn: async () => {
      const token = getAuthToken();
      
      if (!token) {
        setCurrentProject(null);
        setIsAuthError(true);
        localStorage.removeItem('prevision_current_project');
        logout();
        throw new Error('No auth token');
      }

      const response = await fetch('/api/projects', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        setCurrentProject(null);
        setIsAuthError(true);
        localStorage.removeItem('prevision_current_project');
        logout();
        throw new Error('Session expired. Please log in again.');
      }

      if (!response.ok) {
        throw new Error('Failed to fetch projects');
      }

      setIsAuthError(false);
      return response.json();
    },
    retry: (failureCount, error: any) => {
      if (error.message?.includes('Session expired') || error.message?.includes('No auth token')) {
        return false;
      }
      return failureCount < 2;
    },
  });


  useEffect(() => {
    const savedProjectId = localStorage.getItem('prevision_current_project');
    if (savedProjectId && projects.length > 0) {
      const project = projects.find(p => p.id === savedProjectId);
      if (project) {
        setCurrentProject(project);
      } else if (projects.length > 0) {
        setCurrentProject(projects[0]);
      }
    } else if (projects.length > 0 && !currentProject) {
      setCurrentProject(projects[0]);
    }
  }, [projects, currentProject]);

  useEffect(() => {
    if (currentProject) {
      localStorage.setItem('prevision_current_project', currentProject.id);
    }
  }, [currentProject]);

  const createProjectMutation = useMutation({
    mutationFn: async ({ title, metadata }: { title: string; metadata?: Partial<Project> }) => {
      if (isAuthError) {
        return Promise.reject(new Error('Session expired'));
      }

      const token = getAuthToken();
      
      if (!token) {
        setCurrentProject(null);
        setIsAuthError(true);
        localStorage.removeItem('prevision_current_project');
        logout();
        return Promise.reject(new Error('Not authenticated'));
      }

      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ title, ...metadata }),
      });

      if (response.status === 401 || response.status === 403) {
        setCurrentProject(null);
        setIsAuthError(true);
        localStorage.removeItem('prevision_current_project');
        logout();
        throw new Error('Session expired');
      }

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create project');
      }

      return response.json();
    },
    onSuccess: (newProject) => {
      setIsAuthError(false);
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
      setCurrentProject(newProject);
    },
  });

  const updateProjectMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Project> }) => {
      if (isAuthError) {
        return Promise.reject(new Error('Session expired'));
      }

      const token = getAuthToken();
      
      if (!token) {
        setCurrentProject(null);
        setIsAuthError(true);
        localStorage.removeItem('prevision_current_project');
        logout();
        return Promise.reject(new Error('Not authenticated'));
      }

      const response = await fetch(`/api/projects/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });

      if (response.status === 401 || response.status === 403) {
        setCurrentProject(null);
        setIsAuthError(true);
        localStorage.removeItem('prevision_current_project');
        logout();
        throw new Error('Session expired');
      }

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update project');
      }

      return response.json();
    },
    onSuccess: (updatedProject) => {
      setIsAuthError(false);
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
      if (currentProject?.id === updatedProject.id) {
        setCurrentProject(updatedProject);
      }
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: async (id: string) => {
      if (isAuthError) {
        return Promise.reject(new Error('Session expired'));
      }

      const token = getAuthToken();
      
      if (!token) {
        setCurrentProject(null);
        setIsAuthError(true);
        localStorage.removeItem('prevision_current_project');
        logout();
        return Promise.reject(new Error('Not authenticated'));
      }

      const response = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        setCurrentProject(null);
        setIsAuthError(true);
        localStorage.removeItem('prevision_current_project');
        logout();
        throw new Error('Session expired');
      }

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete project');
      }
    },
    onSuccess: (_, deletedId) => {
      setIsAuthError(false);
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
      if (currentProject?.id === deletedId) {
        setCurrentProject(null);
      }
    },
  });

  return (
    <ProjectContext.Provider
      value={{
        currentProject,
        projects: error ? [] : projects,
        isLoading,
        isAuthError,
        setCurrentProject,
        createProject: async (title, metadata) => {
          return createProjectMutation.mutateAsync({ title, metadata });
        },
        updateProject: async (id, updates) => {
          await updateProjectMutation.mutateAsync({ id, updates });
        },
        deleteProject: async (id) => {
          await deleteProjectMutation.mutateAsync(id);
        },
        refreshProjects: async () => {
          await refetch();
        },
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within ProjectProvider');
  }
  return context;
}
