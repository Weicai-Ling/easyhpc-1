// src/roles/admin/pages/ReservationsList.tsx
import cockpit from "cockpit";
import React, { useCallback, useEffect, useState } from "react";
import { Button, DropdownItem, Divider, Flex, FlexItem } from "@patternfly/react-core";
import { KebabDropdown } from "cockpit-components-dropdown.jsx";
import { ListingTable } from "cockpit-components-table.jsx";
import { ReservationAddModal } from "../components/modals/ReservationAddModal";
import { ReservationEditModal } from "../components/modals/ReservationEditModal";
import { ReservationDeleteModal } from "../components/modals/ReservationDeleteModal";
import { Reservation } from "../types/ReservationTypes";

const _ = cockpit.gettext;

export const ReservationsList = () => {
    // Utility to flatten nested objects with parent keys as prefix
    function flattenObject(obj: any, prefix = ""): Record<string, any> {
        const result: Record<string, any> = {};
        for (const key in obj) {
            if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
            const value = obj[key];
            const newKey = prefix ? `${prefix}_${key}` : key;
            if (value && typeof value === "object" && !Array.isArray(value)) {
                Object.assign(result, flattenObject(value, newKey));
            } else {
                result[newKey] = value;
            }
        }
        return result;
    }
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const loadReservations = useCallback(() => {
        setLoading(true);
        cockpit
                .spawn(["scontrol", "--json", "show", "reservation"], { superuser: "try" })
                .then((output) => {
                    const parsed = JSON.parse(output);
                    setReservations(parsed.reservations ?? []);
                    setLoading(false);
                })
                .catch((error) => {
                    console.error("Failed to fetch reservations:", error);
                    setLoading(false);
                });
    }, []);

    useEffect(() => {
        loadReservations();
    }, [loadReservations]);

    const handleAdd = () => setIsAddModalOpen(true);
    const handleEdit = (reservation: Reservation) => {
        setSelectedReservation(reservation);
        setIsEditModalOpen(true);
    };
    const handleDelete = (reservation: Reservation) => {
        setSelectedReservation(reservation);
        setIsDeleteModalOpen(true);
    };

    const handleModalCancel = () => {
        setIsAddModalOpen(false);
        setIsEditModalOpen(false);
        setIsDeleteModalOpen(false);
        setSelectedReservation(null);
    };

    const handleModalSuccess = () => {
        setIsEditModalOpen(false);
        setIsDeleteModalOpen(false);
        setSelectedReservation(null);
        loadReservations();
    };

    // List of keys shown in columns
    const shownKeys = [
        "name", "node_list", "users", "start_time", "end_time", "node_count", "core_count"
    ];

    const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

    const rows = reservations.map((r: Reservation, idx) => {
        // Collect extra keys/values not shown in columns, flatten nested objects
        const flat = flattenObject(r);
        const filteredEntries = Object.entries(flat)
                .filter(([k]) => !shownKeys.includes(k) && k !== "start_time_number" && k !== "end_time_number");
        const extraEntries = (
            <Flex>
                {filteredEntries.map(([k, v], i) => {
                    const displayValue = v === undefined || v === null || v === "" ? "-" : String(v);
                    return (
                        <React.Fragment key={k}>
                            <FlexItem>
                                <b className="expand-key-bold">{k}</b>: {displayValue}
                            </FlexItem>
                            {i < filteredEntries.length - 1 && (
                                <Divider orientation={{ default: 'vertical' }} />
                            )}
                        </React.Fragment>
                    );
                })}
            </Flex>
        );

        return {
            props: { key: r.name },
            columns: [
                {
                    title: '',
                    expand: filteredEntries.length > 0
                        ? {
                            rowIndex: idx,
                            isExpanded: !!expandedRows[r.name],
                            onToggle: () => setExpandedRows(prev => ({ ...prev, [r.name]: !prev[r.name] })),
                        }
                        : undefined,
                },
                r.name,
                r.node_list,
                r.users,
                r.start_time && r.start_time.number ? new Date(r.start_time.number * 1000).toLocaleString() : "-",
                r.end_time && r.end_time.number ? new Date(r.end_time.number * 1000).toLocaleString() : "-",
                r.node_count ?? "-",
                r.core_count ?? "-",
                {
                    title: (
                        <KebabDropdown
                            dropdownItems={[
                                <DropdownItem key="edit" onClick={() => handleEdit(r)}>
                                    {_("Update")}
                                </DropdownItem>,
                                <DropdownItem key="delete" onClick={() => handleDelete(r)}>
                                    {_("Delete")}
                                </DropdownItem>,
                            ]}
                        />
                    ),
                },
            ],
            expandedContent: filteredEntries.length > 0
                ? (
                    <table style={{ width: "100%" }}>
                        <tbody>
                            <tr>
                                <td colSpan={9} style={{ padding: "1em" }}>
                                    <div>{extraEntries}</div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                )
                : undefined,
            initiallyExpanded: false,
        };
    });

    return (
        <>
            <ListingTable
                caption={_("Reservations")}
                columns={[
                    { title: '', props: { width: 10 } },
                    { title: _("Reservation Name"), sortable: true },
                    { title: _("Nodes") },
                    { title: _("Users") },
                    { title: _("Start Time"), sortable: true },
                    { title: _("End Time"), sortable: true },
                    { title: _("Node Count") },
                    { title: _("Core Count") },
                    { title: _("Actions") },
                ]}
                rows={rows}
                {...(loading ? { loading: _("Loading Reservations…") } : {})}
                actions={[
                    <Button key="add" variant="primary" onClick={handleAdd}>
                        {_("Add Reservation")}
                    </Button>,
                ]}
            />

            <ReservationAddModal
                isOpen={isAddModalOpen} onClose={handleModalCancel}
                onSuccess={handleModalSuccess}
            />

            {selectedReservation && (
                <ReservationEditModal
                    isOpen={isEditModalOpen}
                    onClose={handleModalCancel}
                    onSuccess={handleModalSuccess}
                    item={selectedReservation}
                />
            )}

            {selectedReservation && (
                <ReservationDeleteModal
                    isOpen={isDeleteModalOpen}
                    onClose={handleModalCancel}
                    onSuccess={handleModalSuccess}
                    item={{ name: selectedReservation.name ?? "" }}
                />
            )}
        </>
    );
};

export default ReservationsList;
