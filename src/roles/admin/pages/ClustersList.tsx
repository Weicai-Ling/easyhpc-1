// src/roles/admin/pages/ClustersList.tsx
import cockpit from "cockpit";
import React, { useCallback, useEffect, useState } from "react";
import { Button, DropdownItem, Flex, FlexItem } from "@patternfly/react-core";
import { Table, Thead, Tbody, Tr, Th, Td } from "@patternfly/react-table";
import { renderNestedKeyValueList } from "../../../shared/components/renderNestedKeyValueList";
import { KebabDropdown } from "cockpit-components-dropdown.jsx";
import { ListingTable } from "cockpit-components-table.jsx";
import { AddClusterModal } from "../components/modals/AddClusterModal";
import { EditClusterModal } from "../components/modals/EditClusterModal";
import { DeleteClusterModal } from "../components/modals/DeleteClusterModal";

const _ = cockpit.gettext;

interface Cluster {
  name: string;
  controller: { host: string; port: string };
  flags: string;
  nodes: string;
  select_plugin: string;
  defaultqos?: string;
  maxjobs?: string;
  maxwall?: string;
  associations?: Record<string, Record<string, string | number>>;
  tres?: Record<string, string>[];
}

export const ClustersList = () => {
    const [clusters, setClusters] = useState<Cluster[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedCluster, setSelectedCluster] = useState<Cluster | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const loadClusters = useCallback(() => {
        setLoading(true);
        cockpit
                .spawn(["sacctmgr", "list", "clusters", "--json"], { superuser: "try" })
                .then((output) => {
                    const parsed = parseClusters(output);
                    setClusters(parsed);
                    setLoading(false);
                })
                .catch((error) => {
                    console.error("Failed to fetch clusters:", error);
                    setLoading(false);
                });
    }, []);

    useEffect(() => {
        loadClusters();
    }, [loadClusters]);

    const handleEdit = (cluster: Cluster) => {
        setSelectedCluster(cluster);
        setIsEditModalOpen(true);
    };

    const handleDelete = (cluster: Cluster) => {
        setSelectedCluster(cluster);
        setIsDeleteModalOpen(true);
    };

    const handleModalSuccess = () => {
        setIsEditModalOpen(false);
        setIsDeleteModalOpen(false);
        setSelectedCluster(null);
        loadClusters();
    };

    const handleModalCancel = () => {
        setIsEditModalOpen(false);
        setIsDeleteModalOpen(false);
        setIsAddModalOpen(false);
        setSelectedCluster(null);
    };

    const handleAdd = () => {
        setIsAddModalOpen(true);
    };

    const handleAddSuccess = () => {
        setIsAddModalOpen(false);
        loadClusters();
    };

    const parseClusters = (output: string): Cluster[] => {
        try {
            const data = JSON.parse(output);
            return data.clusters || [];
        } catch (e) {
            console.error("JSON parse error:", e);
            return [];
        }
    };

    const renderTable = (rows: Record<string, string>[]) => {
        if (!rows?.length) return null;
        const keys = Object.keys(rows[0]);

        return (
            <Table variant="compact" borders>
                <Thead>
                    <Tr>
                        {keys.map((key) => (
                            <Th key={key}>{key}</Th>
                        ))}
                    </Tr>
                </Thead>
                <Tbody>
                    {rows.map((row, idx) => (
                        <Tr key={row.name ?? idx}>
                            {keys.map((key) => (
                                <Td key={key}>{row[key]}</Td>
                            ))}
                        </Tr>
                    ))}
                </Tbody>
            </Table>
        );
    };

    const rows = clusters.map((cluster) => ({
        props: { key: cluster.name },
        columns: [
            cluster.name,
            ` ${cluster.controller?.host} : ${cluster.controller?.port} `,
            cluster.flags,
            cluster.nodes,
            cluster.select_plugin,
            {
                title: (
                    <KebabDropdown
            dropdownItems={[
                <DropdownItem key="edit" onClick={() => handleEdit(cluster)}>
                    {_("Edit")}
                </DropdownItem>,
                <DropdownItem key="delete" onClick={() => handleDelete(cluster)}>
                    {_("Delete")}
                </DropdownItem>,
            ]}
                    />
                ),
            },
        ],
        expandedContent: (
            <Flex>
                {cluster.associations && Object.keys(cluster.associations).length > 0 && (
                    <FlexItem className="flex-box">
                        <strong>{_("Associations")}</strong>
                        {renderNestedKeyValueList(cluster.associations)}
                    </FlexItem>
                )}
                {cluster.tres && cluster.tres?.length > 0 && (
                    <FlexItem className="flex-box">
                        <strong>{_("TRES")}</strong>
                        {renderTable(cluster.tres)}
                    </FlexItem>
                )}
            </Flex>
        ),
        initiallyExpanded: false,
    }));

    return (
        <>
            <ListingTable
        caption={_("Clusters")}
        columns={[
            { title: _("Name"), sortable: true },
            { title: _("Controller"), sortable: true },
            { title: _("Flags") },
            { title: _("Nodes") },
            { title: _("Select Plugin") },
            { title: _("Actions") },
        ]}
        rows={rows}
        {...(loading ? { loading: _("Loading Clusters…") } : {})}
        actions={[
            <Button key="add" variant="primary" onClick={handleAdd}>
                {_("Add Cluster")}
            </Button>,
        ]}
            />
            <AddClusterModal
        isOpen={isAddModalOpen}
        onClose={handleModalCancel}
        onSuccess={handleAddSuccess}
            />
            {selectedCluster && (
                <EditClusterModal
                    isOpen={isEditModalOpen}
                    onClose={handleModalCancel}
                    onSuccess={handleModalSuccess}
                    cluster={{
                        name: selectedCluster.name,
                        ...(selectedCluster.defaultqos !== undefined && { defaultqos: selectedCluster.defaultqos }),
                        ...(selectedCluster.maxjobs !== undefined && { maxjobs: selectedCluster.maxjobs }),
                        ...(selectedCluster.maxwall !== undefined && { maxwall: selectedCluster.maxwall }),
                    }}
                />
            )}
            {selectedCluster && (
                <DeleteClusterModal
          isOpen={isDeleteModalOpen}
          onClose={handleModalCancel}
          onSuccess={handleModalSuccess}
          cluster={{ name: selectedCluster.name }}
                />
            )}
        </>
    );
};

export default ClustersList;
