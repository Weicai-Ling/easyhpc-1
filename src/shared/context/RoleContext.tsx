// src/shared/context/RoleContext.tsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { useUserRole, Role } from "../hooks/useUserRole";

type RoleContextType = {
  user: string | null;
  originalRole: Role;
  currentRole: Role;
  setCurrentRole: (role: Role) => void;
  loading: boolean;
  error: string | null;
};

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const RoleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, role: originalRole, loading, error } = useUserRole();
    const [currentRole, setCurrentRoleState] = useState<Role>("Unknown");

    useEffect(() => {
        if (!loading && originalRole !== "Unknown") {
            const savedRole = sessionStorage.getItem("currentRole") as Role | null;
            const validRoles = getAvailableRoles(originalRole);
            const initialRole = savedRole && validRoles.includes(savedRole) ? savedRole : originalRole;
            setCurrentRoleState(initialRole);
        }
    }, [originalRole, loading]);

    const setCurrentRole = (role: Role) => {
        sessionStorage.setItem("currentRole", role);
        setCurrentRoleState(role);
    };

    return (
        <RoleContext.Provider value={{ user, originalRole, currentRole, setCurrentRole, loading, error }}>
            {children}
        </RoleContext.Provider>
    );
};

export function useRoleContext() {
    const context = useContext(RoleContext);
    if (!context) throw new Error("useRoleContext must be used within RoleProvider");
    return context;
}

function getAvailableRoles(role: Role): Role[] {
    switch (role) {
    case "Admin":
        return ["Admin", "Operator", "User"];
    case "Operator":
        return ["Operator", "User"];
    case "User":
        return ["User"];
    default:
        return ["Unknown"];
    }
}
