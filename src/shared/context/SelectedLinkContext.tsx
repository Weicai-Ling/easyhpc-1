// src/shared/context/SelectedLinkContext.tsx
import React, { createContext, useContext, useState } from "react";

type SelectedLinkContextType = {
  selectedLink: string | null;
  setSelectedLink: (link: string | null) => void;
};

const SelectedLinkContext = createContext<SelectedLinkContextType | undefined>(undefined);

export const SelectedLinkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [selectedLink, setSelectedLink] = useState<string | null>(null);
    return (
        <SelectedLinkContext.Provider value={{ selectedLink, setSelectedLink }}>
            {children}
        </SelectedLinkContext.Provider>
    );
};

export const useSelectedLinkContext = (): SelectedLinkContextType => {
    const context = useContext(SelectedLinkContext);
    if (!context) {
        throw new Error("useSelectedLinkContext must be used within SelectedLinkProvider");
    }
    return context;
};
