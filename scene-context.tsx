import { createContext, useContext, ReactNode } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from './queryClient';
import { getAuthToken } from './auth-context';
import { useProject } from './project-context';
import type { Scene } from '@shared/schema';

interface SceneContextType {
  scenes: Scene[];
  isLoading: boolean;
  refreshScenes: () => Promise<void>;
  reorderScenes: (sceneIds: string[]) => Promise<void>;
}

const SceneContext = createContext<SceneContextType | undefined>(undefined);

export function SceneProvider({ children }: { children: ReactNode }) {
  const { currentProject } = useProject();

  const { data: scenes = [], isLoading, refetch } = useQuery<Scene[]>({
    queryKey: ['/api/projects', currentProject?.id, 'scenes'],
    queryFn: async () => {
      if (!currentProject) {
        return [];
      }

      const token = getAuthToken();
      if (!token) {
        return [];
      }

      const response = await fetch(`/api/projects/${currentProject.id}/scenes`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch scenes');
      }

      return response.json();
    },
    enabled: !!currentProject,
  });

  const reorderScenesMutation = useMutation({
    mutationFn: async (sceneIds: string[]) => {
      if (!currentProject) {
        throw new Error('No project selected');
      }

      const token = getAuthToken();
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`/api/projects/${currentProject.id}/scenes/reorder`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ sceneIds }),
      });

      if (!response.ok) {
        throw new Error('Failed to reorder scenes');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', currentProject?.id, 'scenes'] });
    },
  });

  return (
    <SceneContext.Provider
      value={{
        scenes,
        isLoading,
        refreshScenes: async () => {
          await refetch();
        },
        reorderScenes: async (sceneIds: string[]) => {
          await reorderScenesMutation.mutateAsync(sceneIds);
        },
      }}
    >
      {children}
    </SceneContext.Provider>
  );
}

export function useScenes() {
  const context = useContext(SceneContext);
  if (!context) {
    throw new Error('useScenes must be used within SceneProvider');
  }
  return context;
}
