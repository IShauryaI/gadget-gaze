import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

interface Compare {
  chosen: string[];
  toggle: (id: string) => void;
  clear: () => void;
}

const CompareContext = createContext<Compare | null>(null);

/** Remembers up to two phones. Choosing a third one replaces the second. */
export const CompareProvider = ({ children }: { children: ReactNode }) => {
  const [chosen, setChosen] = useState<string[]>([]);
  const value = useMemo(() => ({
    chosen,
    toggle: (id: string) => setChosen((now) => (now.includes(id) ? now.filter((other) => other !== id) : [...now.slice(0, 1), id])),
    clear: () => setChosen([]),
  }), [chosen]);
  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
};

export const useCompare = (): Compare => {
  const value = useContext(CompareContext);
  if (!value) throw new Error('useCompare needs a CompareProvider');
  return value;
};
