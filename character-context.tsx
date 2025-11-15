import { createContext, useContext, ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAuthToken } from './auth-context';
import { useProject } from './project-context';
import type { Character } from '@shared/schema';

interface CharacterContextType {
  characters: Character[];
  isLoading: boolean;
  refreshCharacters: () => Promise<void>;
}

const CharacterContext = createContext<CharacterContextType | undefined>(undefined);

export function CharacterProvider({ children }: { children: ReactNode }) {
  const { currentProject } = useProject();

  const { data: characters = [], isLoading, refetch } = useQuery<Character[]>({
    queryKey: ['/api/projects', currentProject?.id, 'characters'],
    queryFn: async () => {
      if (!currentProject) {
        return [];
      }

      const token = getAuthToken();
      if (!token) {
        return [];
      }

      const response = await fetch(`/api/projects/${currentProject.id}/characters`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch characters');
      }

      return response.json();
    },
    enabled: !!currentProject,
  });

  return (
    <CharacterContext.Provider
      value={{
        characters,
        isLoading,
        refreshCharacters: async () => {
          await refetch();
        },
      }}
    >
      {children}
    </CharacterContext.Provider>
  );
}

export function useCharacters() {
  const context = useContext(CharacterContext);
  if (!context) {
    throw new Error('useCharacters must be used within CharacterProvider');
  }
  return context;
}
