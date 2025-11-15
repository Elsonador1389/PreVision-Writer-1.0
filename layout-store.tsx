import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface LayoutState {
  leftSidebarOpen: boolean;
  rightSidebarOpen: boolean;
  activeLeftSection: string | null;
  leftSidebarWidth: number;
  rightSidebarWidth: number;
  collapsedSections: string[];
}

interface LayoutContextType {
  leftSidebarOpen: boolean;
  rightSidebarOpen: boolean;
  activeLeftSection: string | null;
  leftSidebarWidth: number;
  rightSidebarWidth: number;
  collapsedSections: string[];
  toggleLeftSidebar: () => void;
  toggleRightSidebar: () => void;
  setActiveLeftSection: (section: string | null) => void;
  setLeftSidebarWidth: (width: number) => void;
  setRightSidebarWidth: (width: number) => void;
  toggleSection: (section: string) => void;
  isSectionCollapsed: (section: string) => boolean;
}

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

const STORAGE_KEY = "kbanimate-layout-state";

function loadLayoutState(): Partial<LayoutState> {
  // Guard against SSR
  if (typeof window === 'undefined') return {};
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Failed to load layout state:", error);
  }
  return {};
}

function saveLayoutState(state: LayoutState) {
  // Guard against SSR
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Failed to save layout state:", error);
  }
}

export function LayoutProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LayoutState>(() => {
    const stored = loadLayoutState();
    return {
      leftSidebarOpen: stored.leftSidebarOpen ?? true,
      rightSidebarOpen: stored.rightSidebarOpen ?? true,
      activeLeftSection: stored.activeLeftSection ?? "scenes",
      leftSidebarWidth: stored.leftSidebarWidth ?? 280,
      rightSidebarWidth: stored.rightSidebarWidth ?? 320,
      collapsedSections: stored.collapsedSections ?? [],
    };
  });

  // Save state to localStorage whenever it changes
  useEffect(() => {
    saveLayoutState(state);
  }, [state]);

  const toggleLeftSidebar = () => {
    setState(prev => ({ ...prev, leftSidebarOpen: !prev.leftSidebarOpen }));
  };

  const toggleRightSidebar = () => {
    setState(prev => ({ ...prev, rightSidebarOpen: !prev.rightSidebarOpen }));
  };

  const setActiveLeftSection = (section: string | null) => {
    setState(prev => ({ ...prev, activeLeftSection: section }));
  };

  const setLeftSidebarWidth = (width: number) => {
    setState(prev => ({ ...prev, leftSidebarWidth: width }));
  };

  const setRightSidebarWidth = (width: number) => {
    setState(prev => ({ ...prev, rightSidebarWidth: width }));
  };

  const toggleSection = (section: string) => {
    setState(prev => {
      const isCollapsed = prev.collapsedSections.includes(section);
      const newCollapsed = isCollapsed
        ? prev.collapsedSections.filter(s => s !== section)
        : [...prev.collapsedSections, section];
      return { ...prev, collapsedSections: newCollapsed };
    });
  };

  const isSectionCollapsed = (section: string) => {
    return state.collapsedSections.includes(section);
  };

  const value: LayoutContextType = {
    ...state,
    toggleLeftSidebar,
    toggleRightSidebar,
    setActiveLeftSection,
    setLeftSidebarWidth,
    setRightSidebarWidth,
    toggleSection,
    isSectionCollapsed,
  };

  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>;
}

export function useLayout() {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error("useLayout must be used within a LayoutProvider");
  }
  return context;
}
