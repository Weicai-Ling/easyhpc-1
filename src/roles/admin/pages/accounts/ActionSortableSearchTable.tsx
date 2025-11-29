import React, { useState } from "react";
import { Table, Thead, Tbody, Tr, Th, Td, ActionsColumn, IAction } from "@patternfly/react-table";
import {
  TextInput, InputGroup, Button, Toolbar, ToolbarContent, ToolbarItem,
  ToolbarGroup, Pagination, Modal, Form, FormGroup, ModalHeader, ModalBody, ModalFooter
} from "@patternfly/react-core";
import { SearchIcon } from "@patternfly/react-icons";
import cockpit from "cockpit";
const _ = cockpit.gettext;

interface Column {
  title: string; // text to show in <Th>
  key: string;
  sortable?: boolean; // whether column supports sorting
  columnIndex?: number; // index used for sorting
  hasActions?: boolean; // if this column is the "Actions" column
  expandContent?: string | null; // if this column is expandable
}

const columns: Column[] = [
  { title: _("Name"), key: "name", sortable: true, columnIndex: 0 },
  { title: _("Status"), key: "status", sortable: true, columnIndex: 1 },
  { title: _("Region"), key: "region", sortable: true, columnIndex: 2 },
  { title: _("Version"), key: "version" },
  { title: _("Actions"), key: "actions", hasActions: true },
];

type ColumnKey = typeof columns[number]["key"];

// Build RowData dynamically from column titles
type RowData = {
  [K in ColumnKey]: string; // or more specific per column if needed
} & { isOpen?: boolean }; // optional PatternFly expansion state

// Sample dataset
const initialRows: RowData[] = Array.from({ length: 30 }, (_, i) => ({
  name: `Server ${i + 1}`,
  status: i % 2 === 0 ? "Running" : "Stopped",
  Region: ["US East", "US West", "Europe"][i % 3],
  Version: `v1.${i}.0`,
}));

/* -------------------- EditModal -------------------- */
interface EditModalProps {
  isOpen: boolean;
  row: RowData | null;
  onClose: () => void;
  onSave: (updatedRow: RowData) => void;
  position?: "top" | "default";
  variant?: "small" | "medium" | "large" | "default";
}

const EditModal: React.FC<EditModalProps> = ({
  isOpen,
  row,
  onClose,
  onSave,
  position = "default",
  variant = "medium",
}) => {
  const [name, setName] = useState(row?.Name ?? "");

  React.useEffect(() => {
    setName(row?.Name ?? "");
  }, [row]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} position={position} variant={variant}>
      <ModalHeader title={`Editing ${row?.Name}`} />
      <ModalBody>
        <Form>
          <FormGroup label="Name" fieldId="name">
            <TextInput
            id="name"
            value={name}
            onChange={(_evt, val) => setName(val)}
            />
          </FormGroup>
        </Form>
      </ModalBody>
      <ModalFooter>
        <Button
        variant="primary"
        onClick={() => {
          if (row) {
            onSave({ ...row, Name: name });
          }
          onClose();
        }}
        >
          Save
        </Button>
        <Button variant="link" onClick={onClose}>
          Cancel
        </Button>
      </ModalFooter>
    </Modal>
  );
};

/* -------------------- DeleteModal -------------------- */
interface DeleteModalProps {
  isOpen: boolean;
  row: RowData | null;
  onClose: () => void;
  onDelete: (row: RowData) => void;
}

const DeleteModal: React.FC<DeleteModalProps> = ({
  isOpen,
  row,
  onClose,
  onDelete,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} variant="small">
    <ModalHeader title="Confirm Delete" />
    <ModalBody>
      <b>Are you sure you want to delete {row?.Name}?</b>
    </ModalBody>
    <ModalFooter>
      <Button
        variant="danger"
        onClick={() => {
          if (row) {
            onDelete(row);
          }
          onClose();
        }}
      >
        Delete
      </Button>
      <Button variant="link" onClick={onClose}>
        Cancel
      </Button>
    </ModalFooter>
  </Modal>
);

// const ActionSortableSearchTable: React.FC = () => {
const ActionSortableSearchTable: React.FC = () => {
  const [rows, setRows] = useState<RowData[]>(initialRows);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const handleEdit = (row: RowData) => {
    setSelectedRow(row);
    setIsEditOpen(true);
  };

  const handleDelete = (row: RowData) => {
    setSelectedRow(row);
    setIsDeleteOpen(true);
  };

  const getActionItems = (rowIndex: number): IAction[] => [
    {
      title: "Edit",
      onClick: () => handleEdit(pagedRows[rowIndex]),
    },
    {
      title: "Delete",
      onClick: () => handleDelete(pagedRows[rowIndex]),
    },
  ];

  const [sortBy, setSortBy] = useState<{
    index: number;
    direction: "asc" | "desc";
  }>({
    index: 0,
    direction: "asc",
  });
  const [searchText, setSearchText] = useState("");

  // Pagination state
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Sorting handler
  const onSort = (columnIndex: number) => {
    const newDirection =
      sortBy.index === columnIndex && sortBy.direction === "asc"
        ? "desc"
        : "asc";

    const sorted = [...rows].sort((a, b) => {
      const aVal = Object.values(a)[columnIndex] as string | number;
      const bVal = Object.values(b)[columnIndex] as string | number;

      if (typeof aVal === "number" && typeof bVal === "number") {
        return newDirection === "asc" ? aVal - bVal : bVal - aVal;
      } else {
        // fallback to string comparison
        return newDirection === "asc"
          ? String(aVal).localeCompare(String(bVal))
          : String(bVal).localeCompare(String(aVal));
      }
    });

    setRows(sorted);
    setSortBy({ index: columnIndex, direction: newDirection });
  };

  // Expand/collapse
  const onToggleExpand = (rowIndex: number) => {
    const updated = rows.map((row, idx) =>
      idx === rowIndex ? { ...row, isOpen: !row.isOpen } : row,
    );
    setRows(updated);
  };

  // Filter rows
  const filteredRows = rows.filter((row) =>
    Object.values(row)
        .join(" ")
        .toLowerCase()
        .includes(searchText.toLowerCase()),
  );

  // Pagination
  const startIdx = (page - 1) * perPage;
  const endIdx = startIdx + perPage;
  const pagedRows = filteredRows.slice(startIdx, endIdx);

  return (
    <>
      {/* Toolbar with search + pagination */}
      <Toolbar inset={{ default: "insetMd" }}>
        <ToolbarContent>
          {/* Global Add button */}
          <ToolbarItem>
            <Button
              variant="primary"
              onClick={() => {
                const newItem = {
                  name: `Server ${rows.length + 1}`,
                  status: "Running",
                  region: "US East",
                  version: `v1.${rows.length + 1}.0`,
                };
                setRows([...rows, newItem]);
              }}
            >
              Add item
            </Button>
          </ToolbarItem>
          <ToolbarGroup align={{ default: "alignEnd" }}>
            <ToolbarItem>
              <InputGroup>
                <TextInput
                  type="search"
                  aria-label="search input"
                  placeholder="Search"
                  value={searchText}
                  onChange={(_event, value) => setSearchText(value)}
                />
                <Button variant="control" aria-label="search button">
                  <SearchIcon />
                </Button>
              </InputGroup>
            </ToolbarItem>
            <ToolbarItem variant="pagination">
              <Pagination
                itemCount={filteredRows.length}
                perPage={perPage}
                page={page}
                onSetPage={(_evt, newPage) => setPage(newPage)}
                onPerPageSelect={(_evt, newPerPage) => {
                  setPerPage(newPerPage);
                  setPage(1);
                }}
                variant="top"
                isCompact
              />
            </ToolbarItem>
          </ToolbarGroup>
        </ToolbarContent>
      </Toolbar>

      {/* Scrollable container with sticky header */}
      {/* <div style={{ maxHeight: "400px", overflow: "auto" }}> */}
      <div>
        <Table
          aria-label="Action Sortable Checkbox Search Table"
          variant="compact"
          isStickyHeader
        >
          <Thead>
            <Tr>
              {/* expand column */}
              <Th />
              {columns.map((col, idx) =>
                col.sortable
                  ? (
                    <Th
                      key={idx}
                      sort={{
                        sortBy,
                        columnIndex: col.columnIndex ?? idx,
                        onSort: () => onSort(col.columnIndex ?? idx),
                      }}
                    >
                      {col.title} + {idx}
                    </Th>
                  )
                  : (
                    <Th key={idx}>{col.title}</Th>
                  ),
              )}
            </Tr>
          </Thead>
          <Tbody>
            {pagedRows.map((row, rowIndex) => (
              <React.Fragment key={startIdx + rowIndex}>
                <Tr>
                  {/* Expand toggle cell */}
                  <Td
                    expand={{
                      rowIndex: startIdx + rowIndex,
                      isExpanded: !!row.isOpen,
                      onToggle: () => onToggleExpand(startIdx + rowIndex),
                    }}
                  />
                  {columns.map((col) =>
                    col.hasActions
                      ? (
                        <Td key={col.title} dataLabel={col.title}>
                          <ActionsColumn items={getActionItems(rowIndex)} />
                        </Td>
                      )
                      : (
                        <Td key={col.title} dataLabel={col.title}>
                          {row[col.title]}
                        </Td>
                      )
                  )}

                </Tr>
                {row.isOpen && (
                  <Tr isExpanded>
                    <Td />
                    <Td colSpan={5}>
                      <div style={{ padding: "1rem" }}>
                        Expanded details about <b>{row.Name}</b>.
                      </div>
                    </Td>
                  </Tr>
                )}
              </React.Fragment>
            ))}
          </Tbody>
        </Table>
      </div>

      {/* Bottom pagination */}
      <Pagination
        itemCount={filteredRows.length}
        perPage={perPage}
        page={page}
        onSetPage={(_evt, newPage) => setPage(newPage)}
        onPerPageSelect={(_evt, newPerPage) => {
          setPerPage(newPerPage);
          setPage(1);
        }}
        variant="bottom"
        isCompact
      />
      <EditModal
        isOpen={isEditOpen}
        row={selectedRow}
        onClose={() => setIsEditOpen(false)}
        onSave={(updatedRow) => console.log("Saving", updatedRow)}
      />

      <DeleteModal
        isOpen={isDeleteOpen}
        row={selectedRow}
        onClose={() => setIsDeleteOpen(false)}
        onDelete={(row) => console.log("Deleting", row)}
      />
    </>
  );
};

export default ActionSortableSearchTable;
