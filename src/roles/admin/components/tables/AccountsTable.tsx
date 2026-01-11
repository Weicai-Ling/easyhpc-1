// src/components/AccountTable.tsx
import React, { useEffect, useState } from "react";
import cockpit from "cockpit";
import GenericTable, { FieldDef, SubTableDef } from "./GenericTable";

// Types for sub-table structures (associations, coordinators)
interface Association extends Record<string, unknown> {
  account: string;
  cluster: string;
  partition?: string;
  user?: string;
  id?: number;
}

interface Coordinator extends Record<string, unknown> {
  name: string;
  direct?: boolean;
}

interface Account extends Record<string, unknown> {
  description?: string;
  name: string;
  organization?: string;
  flags?: string[];
  cluster?: string[];
  parent?: string;
  associations?: Association[];
  coordinators?: Coordinator[];
}

const AccountsTable: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);

  useEffect(() => {
    cockpit
        .spawn(["sacctmgr", "list", "account", "WithAssoc", "WithCoordinators", "--json"])
        .then((output: string) => {
          const parsed = JSON.parse(output);
          setAccounts(parsed.accounts ?? []);
        })
        .catch((err) => console.error("Error fetching accounts:", err));
  }, []);

  const columns: FieldDef<Account>[] = [
    { key: "name", label: "Name aaa", display:true, type: "textinput", helperText: "Unique name" },
    { key: "description", label: "Description", display:true, type: "textinput" },
    { key: "organization", label: "Organization", display:true, type: "textinput" },
    { key: "flags", label: "Flags", display:false, type: "Checkbox", source: ["UsersAreCoords", "NoUsersAreCoords"] },
    { key: "cluster", label: "Cluster", display:false, type: "Checkbox", source: "sacctmgr -n show cluster format=cluster" },
    { key: "parent", label: "Parent", display:false, type: "FormSelect", source: "sacctmgr -n show account format=account" },
  ];

  const subTables: SubTableDef<Account>[] = [
    {
      key: "associations",
      columns: [
        { key: "account", label: "Account" },
        { key: "cluster", label: "Cluster" },
        { key: "partition", label: "Partition" },
        { key: "user", label: "User" },
        { key: "id", label: "ID" },
      ],
    },
    {
      key: "coordinators",
      columns: [
        { key: "name", label: "Name" },
        { key: "direct", label: "Direct" },
      ],
    },
  ];

  const handleEdit = (rowIndex: number, updated: Account) => {
    setAccounts((prev) => {
      const copy = [...prev];
      if (rowIndex >= 0 && rowIndex < copy.length) {
        copy[rowIndex] = { ...copy[rowIndex], ...updated };
      }
      return copy;
    });
  };

  const handleDelete = (rowIndex: number) => {
    setAccounts((prev) => prev.filter((_, i) => i !== rowIndex));
  };

  return (
    <GenericTable<Account>
      data={accounts}
      columns={columns}
      subTables={subTables}
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  );
};

export default AccountsTable;
