// src/RoleSwitcher.tsx
import React from "react";
import { useRoleContext } from "./shared/context/RoleContext";
import { Role } from "./shared/hooks/useUserRole";
import {
    Dropdown,
    DropdownList,
    DropdownItem,
    MenuToggle,
} from "@patternfly/react-core";
import {
    UserIcon,
    WrenchIcon,
    ShieldAltIcon,
    UserShieldIcon,
    CogsIcon,
    ToolsIcon,
    BlueprintIcon,
} from "@patternfly/react-icons";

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

function getRoleIcon(role: Role) {
    switch (role) {
    case "Admin":
        return <UserShieldIcon style={{ color: '#c9190b' }} />;
    case "Operator":
        return <ToolsIcon style={{ color: '#f0ab00' }} />;
    case "User":
        return <UserIcon style={{ color: '#0066cc' }} />;
    default:
        return <UserIcon style={{ color: '#0066cc' }} />;
    }
}

export const RoleSwitcher: React.FC = () => {
    const { currentRole, originalRole, setCurrentRole } = useRoleContext();
    const [isOpen, setIsOpen] = React.useState(false);

    const options = getAvailableRoles(originalRole).filter(r => r !== currentRole);
    if (options.length === 0) return null;

    return (
        <Dropdown
      isOpen={isOpen}
      onSelect={() => setIsOpen(false)}
      onOpenChange={setIsOpen}
      toggle={(toggleRef) => (
          <MenuToggle
          ref={toggleRef}
          onClick={() => setIsOpen(!isOpen)}
          isExpanded={isOpen}
              variant="plain"
          >
              {getRoleIcon(currentRole)}&nbsp;&nbsp;{currentRole}
          </MenuToggle>
      )}
            shouldFocusToggleOnSelect
  popperProps={{
      position: 'right'
  }}
        >
            <DropdownList>
                {options.map((role) => (
                    <DropdownItem
                        key={role} onClick={() => setCurrentRole(role)}
                    >
                        {getRoleIcon(role)}&nbsp;&nbsp;{role}
                    </DropdownItem>
                ))}
            </DropdownList>
        </Dropdown>
    );
};
