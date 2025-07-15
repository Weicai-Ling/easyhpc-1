// src/components/RoleSwitcher.tsx
import React from "react";
import { useRoleContext } from "./shared/context/RoleContext";
import { Role } from "./shared/hooks/useUserRole";
import {
        Dropdown,
        DropdownList,
        DropdownItem,
        MenuToggle,
      } from "@patternfly/react-core";
      
     
function getAvailableRoles(role: Role): Role[] {
        switch (role) {
          case "Admin":
            return ["Admin", "Operator", "User"];
          case "Operator":
            return ["Operator", "User"];
          case "User":
            return ["User"];
          default:
            return [];
        }
      }
      
export const RoleSwitcher: React.FC = () => {
        const { currentRole, originalRole, setCurrentRole } = useRoleContext();
        const [isOpen, setIsOpen] = React.useState(false);
      
        const options = getAvailableRoles(originalRole).filter((r) => r !== currentRole);
      
        if (options.length === 0) return null;
      
        return (
          <Dropdown
            isOpen={isOpen}
            onSelect={() => setIsOpen(false)}
            onOpenChange={setIsOpen}
            toggle={(toggleRef) => (
              <MenuToggle ref={toggleRef} onClick={() => setIsOpen(!isOpen)} isExpanded={isOpen}>
                Switch Role: {currentRole}
              </MenuToggle>
            )}
            shouldFocusToggleOnSelect
          >
            <DropdownList>
              {options.map((role) => (
                <DropdownItem key={role} onClick={() => setCurrentRole(role)}>
                  {role}
                </DropdownItem>
              ))}
            </DropdownList>
          </Dropdown>
        );
      };
      
