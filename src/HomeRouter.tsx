// src/pages/HomeRouter.tsx
import React from "react";
import { useRoleContext } from "./shared/context/RoleContext";
import { Spinner, Alert } from "@patternfly/react-core";
import { RoleSwitcher } from "./RoleSwitcher";
import { UserHome } from "./roles/user/pages/UserHome"
import { OperatorHome } from "./roles/operator/pages/OperatorHome";
import  AdminHome from "./roles/admin/pages/AdminHome";

export const HomeRouter: React.FC = () => {
  const { currentRole, user, loading, error } = useRoleContext();

  if (loading) return <Spinner />;
  if (error) return <Alert variant="danger" title="Error">{error}</Alert>;

  return (
    <div>
      <div style={{ float: "right" }}>
        <RoleSwitcher />
      </div>
      <h2>Welcome {user}, role: {currentRole}</h2>
      <hr />
      {currentRole === "User" && <UserHome />}
      {/* {currentRole === "Operator" && <OperatorHome />} */}
      {/* {currentRole === "Admin" && <AdminHome />} */}
    </div>
  );
};
