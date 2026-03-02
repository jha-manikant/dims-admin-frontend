"use client";

import * as React from "react";

export interface Participant {
  clientId: string | number;
  id: string | number;
  name: string;
  row?: Record<string, unknown>;
  index?: number;
}

interface SelectedParticipantsContextType {
  participants: Participant[];
  setParticipants: (participants: Participant[]) => void;
  removeParticipant: (id: string | number) => void;
  clearParticipants: () => void;
}

const SelectedParticipantsContext = React.createContext<
  SelectedParticipantsContextType | undefined
>(undefined);

export function SelectedParticipantsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [participants, setParticipants] = React.useState<Participant[]>([]);

  const removeParticipant = React.useCallback((id: string | number) => {
    setParticipants((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clearParticipants = React.useCallback(() => {
    setParticipants([]);
  }, []);

  const value = React.useMemo(
    () => ({
      participants,
      setParticipants,
      removeParticipant,
      clearParticipants,
    }),
    [participants, removeParticipant, clearParticipants]
  );

  return (
    <SelectedParticipantsContext.Provider value={value}>
      {children}
    </SelectedParticipantsContext.Provider>
  );
}

export function useSelectedParticipants() {
  const context = React.useContext(SelectedParticipantsContext);
  if (context === undefined) {
    throw new Error(
      "useSelectedParticipants must be used within a SelectedParticipantsProvider"
    );
  }
  return context;
}

// Safe hook that returns undefined if provider is not available
export function useSelectedParticipantsSafe() {
  const context = React.useContext(SelectedParticipantsContext);
  return context;
}
