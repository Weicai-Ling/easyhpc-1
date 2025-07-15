import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  Spinner
} from "@patternfly/react-core";
import {
        ExpandableRowContent,
        Table,
        Thead,
        Tbody,
        Tr,
        Th,
        Td
} from '@patternfly/react-table';

import { MinusCircleIcon, PlusCircleIcon } from "@patternfly/react-icons";
import cockpit from "cockpit";

interface UsersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SlurmUser {
  user: string;
  defaultAccount?: string;
  adminLevel?: string;
  partition?: string;
  share?: string;
  usage?: string;
}

export const PartitionsModal: React.FC<UsersModalProps> = ({ isOpen, onClose }) => {
  const [users, setUsers] = useState<SlurmUser[]>([]);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);

  const fetchUsers = () => {
    setLoading(true);
    cockpit
      .spawn(["sacctmgr", "list", "user", "format=User,DefaultAccount,AdminLevel", "--noheader"], { superuser: true })
      .stream((out) => {
        const lines = out
          .trim()
          .split("\n")
          .filter((line) => line.trim().length > 0);

        const parsed = lines.map((line) => {
          const parts = line.trim().split(/\s+/);
          return {
            user: parts[0],
            defaultAccount: parts[1] || "",
            adminLevel: parts[2] || "",
          } as SlurmUser;
        });

        setUsers(parsed);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen]);

  const toggleRow = (index: number) => {
    const newExpanded = new Set(expandedRows);
    if (expandedRows.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedRows(newExpanded);
  };

  return (
    <Modal
      title="Manage Users"
      isOpen={isOpen}
      onClose={onClose}
      variant="large"
      actions={[
        <Button key="close" variant="secondary" onClick={onClose}>
          Close
        </Button>,
      ]}
    >
      {loading ? (
        <Spinner size="xl" />
      ) : (
        <Table aria-label="Slurm User Table" variant="compact" borders>
          <Thead>
            <Tr>
              <Th />
              <Th>User</Th>
              <Th>Default Account</Th>
              <Th>Admin Level</Th>
            </Tr>
          </Thead>
          <Tbody>
            {users.map((user, index) => (
              <React.Fragment key={index}>
                <Tr>
                  <Td
                    expand={{
                      rowIndex: index,
                      isExpanded: expandedRows.has(index),
                      onToggle: () => toggleRow(index),
                      expandId: `user-expand-${index}`,
                      icon: expandedRows.has(index) ? <MinusCircleIcon /> : <PlusCircleIcon />,
                    }}
                  />
                  <Td>{user.user}</Td>
                  <Td>{user.defaultAccount}</Td>
                  <Td>{user.adminLevel}</Td>
                </Tr>
                {expandedRows.has(index) && (
                  <Tr isExpanded>
                    <Td />
                    <Td colSpan={3}>
                      <ExpandableRowContent>
                        {/* Placeholder for future user details like limits, qos, etc */}
                        <strong>User:</strong> {user.user}
                        <br />
                        <strong>Default Account:</strong> {user.defaultAccount}
                        <br />
                        <strong>Admin Level:</strong> {user.adminLevel}
                      </ExpandableRowContent>
                    </Td>
                  </Tr>
                )}
              </React.Fragment>
            ))}
          </Tbody>
        </Table>
      )}
    </Modal>
  );
};
