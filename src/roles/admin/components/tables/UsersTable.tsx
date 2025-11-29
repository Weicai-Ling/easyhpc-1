import React, { useEffect, useState } from "react";
import cockpit from "cockpit";
import GenericTable, { ColumnDef, SubTableDef } from "./GenericTable";

// Subtable types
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

// Top-level user row. We allow arbitrary string keys so we can add flattened
// fields like 'default.account'.
interface UserRow extends Record<string, unknown> {
  name?: string;
  // 'default.account' will be added as a flattened key at runtime
  associations?: Association[];
  coordinators?: Coordinator[];
  administrator_level?: string;
}

const UsersTable: React.FC = () => {
  const [users, setUsers] = useState<UserRow[]>([]);

  useEffect(() => {
    cockpit
        .spawn(["sacctmgr", "list", "user", "withassoc", "--json"])
        .then((output: string) => {
          const parsed = JSON.parse(output || "{}");
          setUsers(parsed.users ?? []);
        })
        .catch((err) => console.error("Error fetching users:", err));
  }, []);

  // Column keys: we intentionally use a dotted key for default.account which
  // is present on each flattened row object.
  const columns: ColumnDef<UserRow>[] = [
    { key: "name", label: "Name" },
    { key: "default.account", label: "Default Account" },
    { key: "administrator_level", label: "Administrator Level" },
  ];

  const subTables: SubTableDef<UserRow>[] = [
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

  // GenericTable's types expect ColumnDef<T>, but because we use dotted keys
  // (e.g. "default.account") we cast to any to keep the call-site simple.
  const handleEdit = (rowIndex: number, updated: UserRow) => {
    setUsers((prev) => {
      const copy = [...prev];
      if (rowIndex >= 0 && rowIndex < copy.length) {
        copy[rowIndex] = { ...copy[rowIndex], ...updated };
      }
      return copy;
    });
  };

  const handleDelete = (rowIndex: number) => {
    setUsers((prev) => prev.filter((_, i) => i !== rowIndex));
  };

  return (
    <GenericTable<UserRow>
      data={users}
      columns={columns}
      subTables={subTables}
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  );
};

export default UsersTable;
