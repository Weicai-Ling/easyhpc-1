import React, { useState, useEffect } from "react";
import {
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  ExpandableRowContent,
  Caption,
  ActionsColumn,
  IAction,
} from "@patternfly/react-table";
import {
  Toolbar,
  ToolbarContent,
  ToolbarItem,
  Button,
  InputGroup,
  TextInput,
  Pagination,
  ToolbarGroup,
  Modal,
  Form,
  FormGroup,
  ModalBody,
  ModalFooter,
  Checkbox,
  Radio,
  FormSelect,
  FormSelectOption,
} from "@patternfly/react-core";
import cockpit from "cockpit";

// Use a stricter generic record type: keys are string and values unknown.
// Unified field definition used both for table columns and modal inputs.
export interface FieldDef<T extends Record<string, unknown>> {
  // allow dotted-paths (e.g. "default.account") as well as simple keys
  key: Extract<keyof T, string> | string;
  label: string;
  // whether this field should be displayed in the main table (defaults to true)
  display?: boolean;
  // optional input properties used in the edit/add modal
  type?: "Checkbox" | "Radio" | "FormSelect" | "textinput";
  // source can be a command string (to run via cockpit.spawn) or an array of string options
  source?: string | string[];
  // optional helper text shown under the input
  helperText?: string;
}

export interface SubTableDef<T extends Record<string, unknown>> {
  // property on the row that holds the subtable (can be a simple key)
  key: Extract<keyof T, string> | string;
  columns: { key: string; label: string }[];
}

export interface GenericTableProps<T extends Record<string, unknown>> {
  data: T[];
  // All fields (both visible table columns and modal-only fields) are provided
  columns: FieldDef<T>[];
  subTables?: SubTableDef<T>[];
  // optional row actions provider (for inline actions column)
  getActions?: (row: T, rowIndex: number) => IAction[];
  // Optional callbacks invoked when user edits or deletes a row via the
  // built-in actions. Row index is the absolute index in the `data` array.
  onEdit?: (rowIndex: number, updated: T) => void;
  onDelete?: (rowIndex: number) => void;
}

export function GenericTable<T extends Record<string, unknown>>({
  data,
  columns,
  subTables,
  getActions,
  onEdit,
  onDelete,
}: GenericTableProps<T>) {
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  // toolbar / paging / search state
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Edit/Delete modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingDraft, setEditingDraft] = useState<Partial<T> | null>(null);
  const [optionsMap, setOptionsMap] = useState<Record<string, string[]>>({});

  const toggleExpand = (index: number): void => {
    setExpanded((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const renderCell = (value: unknown): string => {
    if (Array.isArray(value)) return value.join(", ");
    if (typeof value === "object" && value !== null) return JSON.stringify(value);
    return value !== undefined && value !== null ? String(value) : "";
  };

  // Resolve dotted path like 'default.account' on an object
  const resolvePath = (obj: unknown, path: string): unknown => {
    if (!path) return undefined;
    return path.split('.').reduce((acc: unknown, part: string) => {
      if (acc === undefined || acc === null) return undefined;
      if (typeof acc === 'object') return (acc as Record<string, unknown>)[part];
      return undefined;
    }, obj);
  };

  // Helper type guard
  const isRecordArray = (value: unknown): value is Record<string, unknown>[] => {
    return Array.isArray(value) && value.every((v) => typeof v === "object");
  };

  // Helpers to clone and set nested paths on an object (supports dotted keys)
  const cloneRow = (r: T) => JSON.parse(JSON.stringify(r)) as T;

  const setPath = (obj: Record<string, unknown>, path: string, value: unknown) => {
    const parts = path.split('.');
    let cur: Record<string, unknown> = obj;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (i === parts.length - 1) {
        cur[p] = value;
      } else {
        if (cur[p] === undefined || typeof cur[p] !== 'object') cur[p] = {};
        cur = cur[p] as Record<string, unknown>;
      }
    }
  };

  const updateDraftValue = (path: string, value: unknown) => {
    setEditingDraft((prev) => {
      const copy = JSON.parse(JSON.stringify(prev || {}));
      setPath(copy as Record<string, unknown>, path, value);
      return copy;
    });
  };

  // load option sources when edit modal opens
  useEffect(() => {
    if (!isEditModalOpen) return;
    let mounted = true;
    (async () => {
      for (const col of columns as FieldDef<T>[]) {
        const c = col as FieldDef<T>;
        if (!c.type || !c.source) continue;
        const key = String(c.key);
        if (Array.isArray(c.source)) {
          setOptionsMap((prev) => ({ ...prev, [key]: c.source as string[] }));
          continue;
        }
        if (typeof c.source === 'string') {
          try {
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore cockpit.spawn may be available at runtime
            const out = await cockpit.spawn(c.source as string);
            const s = String(out || "");
            const opts = s.split('\n').map((l) => l.trim()).filter(Boolean);
            if (mounted) setOptionsMap((prev) => ({ ...prev, [key]: opts }));
          } catch (err) {
            // eslint-disable-next-line no-console
            console.error('Failed to load source for', key, err);
          }
        }
      }
    })();
    return () => { mounted = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditModalOpen]);

  const deepMerge = (target: Record<string, unknown>, source: Record<string, unknown>) => {
    for (const k of Object.keys(source)) {
      const sv = source[k];
      if (
        sv &&
        typeof sv === 'object' &&
        !Array.isArray(sv) &&
        target[k] &&
        typeof target[k] === 'object' &&
        !Array.isArray(target[k])
      ) {
        deepMerge(target[k] as Record<string, unknown>, sv as Record<string, unknown>);
      } else {
        target[k] = sv;
      }
    }
    return target;
  };

  // Apply client-side search and pagination
  const filtered = searchText
    ? data.filter((row) =>
      JSON.stringify(row)
          .toLowerCase()
          .includes(searchText.toLowerCase())
    )
    : data;
  const itemCount = filtered.length;
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  // Open edit modal for a specific row
  const openEditModalFor = (rowIndex: number, row: T) => {
    setEditingIndex(rowIndex);
    setEditingDraft(cloneRow(row));
    setIsEditModalOpen(true);
  };

  const openDeleteModalFor = (rowIndex: number) => {
    setEditingIndex(rowIndex);
    setIsDeleteModalOpen(true);
  };

  const closeModals = () => {
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(false);
    setEditingIndex(null);
    setEditingDraft(null);
  };

  const confirmEdit = () => {
    if (editingIndex === null || editingDraft === null) return;
    const original = cloneRow(data[editingIndex]);
    const merged = deepMerge(original as Record<string, unknown>, editingDraft as Record<string, unknown>);
    onEdit?.(editingIndex, merged as T);
    closeModals();
  };

  const confirmDelete = () => {
    if (editingIndex === null) return;
    onDelete?.(editingIndex);
    closeModals();
  };

  return (
    <>
      {/* Toolbar */}
      <Toolbar>
        <ToolbarContent>
          <ToolbarGroup align={{ default: 'alignStart' }}>
            <ToolbarItem>
              <Button
              variant="primary"
              onClick={() => {
                const newRow = {} as T;
                (data as T[]).push(newRow);
              }}
              >
                Add item
              </Button>
            </ToolbarItem>
          </ToolbarGroup>
          <ToolbarGroup align={{ default: 'alignEnd' }}>
            <ToolbarItem>
              <InputGroup>
                <TextInput
                type="search"
                aria-label="search input"
                placeholder="Search"
                value={searchText}
                onChange={(_e, v) => { setSearchText(v); setPage(1) }}
                />
              </InputGroup>
            </ToolbarItem>
            <ToolbarItem variant="pagination">
              <Pagination
              itemCount={itemCount}
              perPage={perPage}
              page={page}
              onSetPage={(_e, p) => setPage(p)}
              onPerPageSelect={(_e, pp) => { setPerPage(pp); setPage(1) }}
              variant="top"
              isCompact
              />
            </ToolbarItem>
          </ToolbarGroup>
        </ToolbarContent>
      </Toolbar>

      <Table aria-label="Generic Table" variant="compact" borders isExpandable>
        <Thead>
          <Tr>
            <Th />
            {columns.filter(c => c.display !== false).map((col) => (
              <Th key={String(col.key)}>{col.label}</Th>
            ))}
            {(getActions || onEdit || onDelete) && <Th>Actions</Th>}
          </Tr>
        </Thead>
        <Tbody>
          {paged.map((row, pageIndex) => {
            const rowIndex = (page - 1) * perPage + pageIndex;
            let actionItems: IAction[];
            if (getActions) {
              actionItems = getActions(row, rowIndex);
            } else {
              actionItems = [
                { title: 'Edit', onClick: () => openEditModalFor(rowIndex, row) },
                { title: 'Delete', onClick: () => openDeleteModalFor(rowIndex) },
              ];
            }
            return (
              <React.Fragment key={rowIndex}>
                <Tr>
                  <Td
                    expand={{
                      rowIndex,
                      isExpanded: !!expanded[rowIndex],
                      onToggle: () => toggleExpand(rowIndex),
                    }}
                  />
                  {columns.filter(c => c.display !== false).map((col) => {
                    const val = resolvePath(row, col.key);
                    return (
                      <Td key={col.key} dataLabel={String(col.label)}>
                        {renderCell(val)}
                      </Td>
                    );
                  })}
                  {(getActions || onEdit || onDelete) && (
                    <Td isActionCell dataLabel="Actions">
                      <ActionsColumn items={actionItems} />
                    </Td>
                  )}
                </Tr>

                {expanded[rowIndex] && (
                  <Tr isExpanded>
                    <Td />
                    <Td colSpan={columns.filter(c => c.display !== false).length + (getActions ? 1 : 0)}>
                      <ExpandableRowContent>
                        {subTables?.map((sub) => {
                          const subValue = resolvePath(row, sub.key);
                          if (!isRecordArray(subValue) || subValue.length === 0) {
                            return (
                              <div key={String(sub.key)} style={{ marginBottom: "1rem" }}>
                                <strong>{String(sub.key)}</strong>
                                <div>No data available</div>
                              </div>
                            );
                          }

                          const subRows = subValue as Record<string, unknown>[];
                          return (
                            <div key={String(sub.key)} style={{ border: "1px solid var(--pf-global--BorderColor--100, #d2d2d2)", borderRadius: "4px", overflow: "hidden", marginBottom: "1rem", backgroundColor: "var(--pf-global--BackgroundColor--100, #ffffff)" }}>
                              <Table
                                aria-label={`Subtable for ${String(sub.key)}`}
                                variant="compact"
                                borders
                              >
                                <Caption>{String(sub.key)} </Caption>
                                <Thead>
                                  <Tr>
                                    {sub.columns.map((c) => (
                                      <Th key={c.key}>{c.label}</Th>
                                    ))}
                                  </Tr>
                                </Thead>
                                <Tbody>
                                  {subRows.map((subRow, subIndex) => (
                                    <Tr key={subIndex}>
                                      {sub.columns.map((c) => (
                                        <Td key={c.key} dataLabel={String(c.label)}>{renderCell(resolvePath(subRow, c.key))}</Td>
                                      ))}
                                    </Tr>
                                  ))}
                                </Tbody>
                              </Table>
                            </div>
                          );
                        })}
                      </ExpandableRowContent>
                    </Td>
                  </Tr>
                )}
              </React.Fragment>
            );
          })}
        </Tbody>
      </Table>

      {/* Edit modal */}
      <Modal
        title="Edit row"
        isOpen={isEditModalOpen}
        onClose={closeModals}
        variant="small"
      >
        <ModalBody>
          <Form>
            {(columns as FieldDef<T>[]).map((col) => {
              const fieldId = `edit-${String(col.key).replace(/\./g, '-')}`;
              const colKey = String(col.key);
              const val = resolvePath(editingDraft as unknown, col.key);
                const isInput = Boolean((col as any).type);
                const iDef = col as FieldDef<T>;
              return (
                <FormGroup
                  label={col.label}
                  fieldId={fieldId}
                  key={colKey}
                >
                  {isInput && iDef.type === 'textinput' && (
                    <>
                      <TextInput
                        value={String(val ?? "")}
                        onChange={(_e, v) => updateDraftValue(col.key, v)}
                        aria-label={col.label}
                      />
                      {iDef.helperText && <div style={{ fontSize: '0.8em', color: '#6a6e73', marginTop: 6 }}>{iDef.helperText}</div>}
                    </>
                  )}

                  {isInput && iDef.type === 'FormSelect' && (
                    <>
                      <FormSelect
                        value={String(val ?? "")}
                        onChange={(_e, v) => updateDraftValue(col.key, v)}
                        aria-label={col.label}
                      >
                        {(optionsMap[colKey] || []).map((opt) => (
                          <FormSelectOption key={opt} value={opt} label={opt} />
                        ))}
                      </FormSelect>
                      {iDef.helperText && <div style={{ fontSize: '0.8em', color: '#6a6e73', marginTop: 6 }}>{iDef.helperText}</div>}
                    </>
                  )}

                  {isInput && iDef.type === 'Checkbox' && (
                    <div>
                      {((optionsMap[colKey] || (Array.isArray(iDef.source) ? iDef.source : [])) as string[]).map((opt) => {
                        const checked = Array.isArray(val) ? (val as string[]).includes(opt) : false;
                        return (
                          <Checkbox
                            key={opt}
                            id={`${fieldId}-${opt}`}
                            label={opt}
                            isChecked={checked}
                            onChange={(isChecked) => {
                              const cur = Array.isArray(val) ? [...(val as string[])] : [];
                              const idx = cur.indexOf(opt);
                              if (isChecked && idx === -1) cur.push(opt);
                              if (!isChecked && idx !== -1) cur.splice(idx, 1);
                              updateDraftValue(col.key, cur);
                            }}
                          />
                        );
                      })}
                      {iDef.helperText && <div style={{ fontSize: '0.8em', color: '#6a6e73', marginTop: 6 }}>{iDef.helperText}</div>}
                    </div>
                  )}

                  {isInput && iDef.type === 'Radio' && (
                    <div>
                      {((optionsMap[colKey] || (Array.isArray(iDef.source) ? iDef.source : [])) as string[]).map((opt) => (
                        <Radio
                          name={fieldId}
                          id={`${fieldId}-${opt}`}
                          key={opt}
                          label={opt}
                          isChecked={String(val ?? '') === opt}
                          onChange={(_, isChecked) => { if (isChecked) updateDraftValue(col.key, opt); }}
                        />
                      ))}
                      {iDef.helperText && <div style={{ fontSize: '0.8em', color: '#6a6e73', marginTop: 6 }}>{iDef.helperText}</div>}
                    </div>
                  )}

                  {!isInput && (
                    <TextInput
                      value={String(val ?? "")}
                      onChange={(_e, v) => updateDraftValue(col.key, v)}
                      aria-label={col.label}
                    />
                  )}
                </FormGroup>
              );
            })}
          </Form>
        </ModalBody>
        <ModalFooter>
          <Button key="save" variant="primary" onClick={confirmEdit}>Save</Button>
          <Button key="cancel" variant="link" onClick={closeModals}>Cancel</Button>
        </ModalFooter>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal
        title="Confirm delete"
        isOpen={isDeleteModalOpen}
        onClose={closeModals}
        variant="small"
      >
        <ModalBody>
          <div>Are you sure you want to delete this row?</div>
        </ModalBody>
        <ModalFooter>
          <Button key="confirm" variant="danger" onClick={confirmDelete}>Delete</Button>
          <Button key="cancel" variant="link" onClick={closeModals}>Cancel</Button>
        </ModalFooter>
      </Modal>

      {/* footer pagination */}
      <div style={{ paddingTop: 8 }}>
        <Pagination
          itemCount={itemCount}
          perPage={perPage}
          page={page}
          onSetPage={(_e, p) => setPage(p)}
          onPerPageSelect={(_e, pp) => { setPerPage(pp); setPage(1) }}
          isCompact
        />
      </div>
    </>
  );
}

export default GenericTable;
