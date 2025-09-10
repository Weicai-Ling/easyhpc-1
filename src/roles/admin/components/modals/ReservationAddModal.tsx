import React, { useState, useEffect } from "react";
import {
    Modal,
    Button,
    Form,
    FormGroup,
    TextInput,
    Checkbox,
    Select,
    SelectList,
    SelectOption,
    MenuToggle,
    MenuToggleElement,
    ModalFooter,
    ModalHeader,
    ModalBody,
    Grid,
    GridItem
} from "@patternfly/react-core";
import cockpit from "cockpit";

interface ModalActionsProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const flagsList = [
    "MAINT", "IGNORE_JOBS", "LICENSE_ONLY", "DAILY", "ANY_NODES", "SPEC_NODES", "TIME_FLOAT"
];

export const ReservationAddModal: React.FC<ModalActionsProps> = ({ isOpen, onClose, onSuccess }) => {
    const [starttime, setStarttime] = useState("");
    const [duration, setDuration] = useState("");
    const [users, setUsers] = useState<string[]>([]);
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [showHelp, setShowHelp] = useState(false);
    const [isUserOpen, setIsUserOpen] = useState(false);

    const [partitions, setPartitions] = useState<string[]>([]);
    const [selectedPartition, setSelectedPartition] = useState<string>("");
    const [isPartitionOpen, setIsPartitionOpen] = useState(false);

    const [nodes, setNodes] = useState<string[]>([]);
    const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
    const [isNodeOpen, setIsNodeOpen] = useState(false);

    const [selectedFlags, setSelectedFlags] = useState<string[]>([]);
    useEffect(() => {
        console.log('selectedFlags:', selectedFlags);
    }, [selectedFlags]);
    const [licenses, setLicenses] = useState("");
    const [burstbuffer, setBurstbuffer] = useState("");
    const [nodecnt, setNodecnt] = useState("");
    const [corecnt, setCorecnt] = useState("");
    const [tres, setTres] = useState("");

    useEffect(() => {
        cockpit.spawn(["sacctmgr", "list", "users", "format=User"]).then(data => {
            const list = data.split("\n").slice(2)
                    .map(l => l.trim())
                    .filter(Boolean);
            setUsers(list);
        });
    }, []);

    useEffect(() => {
        cockpit.spawn(["scontrol", "show", "partitions"]).then(data => {
            const list = [...data.matchAll(/PartitionName=(\S+)/g)].map(m => m[1]);
            setPartitions(list);
        });
    }, []);

    useEffect(() => {
        cockpit.spawn(["scontrol", "show", "nodes"]).then(data => {
            const list = [...data.matchAll(/NodeName=(\S+)/g)].map(m => m[1]);
            setNodes(list);
        });
    }, []);

    const toggleUser = (user: string) => {
        setSelectedUsers(prev =>
            prev.includes(user) ? prev.filter(u => u !== user) : [...prev, user]
        );
    };

    const toggleNode = (node: string) => {
        setSelectedNodes(prev =>
            prev.includes(node) ? prev.filter(n => n !== node) : [...prev, node]
        );
    };

    const toggleFlag = (flag: string) => {
        setSelectedFlags(prev =>
            prev.includes(flag) ? prev.filter(f => f !== flag) : [...prev, flag]
        );
    };

    const handleSubmit = () => {
        const isResourceFilled = selectedNodes.length > 0 || nodecnt || corecnt || selectedPartition;
        if (!starttime || !duration || selectedUsers.length === 0 || selectedFlags.length === 0 || !isResourceFilled) {
            setShowHelp(true);
            return;
        }
        setShowHelp(false);
        const cmd = ["scontrol", "create", "reservation"];
        if (starttime) cmd.push(`StartTime=${starttime}`);
        if (duration) cmd.push(`Duration=${duration}`);
        if (selectedUsers.length) cmd.push(`User=${selectedUsers.join(",")}`);
        if (selectedFlags.length) cmd.push(`Flags=${selectedFlags.join(",")}`);
        if (licenses) cmd.push(`Licenses=${licenses}`);
        if (burstbuffer) cmd.push(`BurstBuffer=${burstbuffer}`);
        if (selectedNodes.length) cmd.push(`Nodes=${selectedNodes.join(",")}`);
        if (nodecnt) cmd.push(`NodeCnt=${nodecnt}`);
        if (corecnt) cmd.push(`CoreCnt=${corecnt}`);
        if (selectedPartition) cmd.push(`PartitionName=${selectedPartition}`);
        if (tres) cmd.push(`TRES=${tres}`);

        console.log('cockpit.spawn command:', cmd);
        cockpit.spawn(cmd, { superuser: "try" })
                .then(() => {
                    onSuccess();
                    onClose();
                })
                .catch(err => console.error("Reservation creation failed", err));
    };

    return (
        <Modal
            variant='medium' isOpen={isOpen} onClose={onClose}
        >
            <ModalHeader title="Create Slurm Reservation" />
            <ModalBody>
                {showHelp && (
                    <div style={{ color: "red", marginBottom: "1em" }}>
                       KKKK Please fill in <b>Start Time</b>, <b>Duration</b>, select at least one <b>User</b>, select at least one <b>Flag</b>, and fill at least one of <b>Nodes</b>, <b>NodeCnt</b>, <b>CoreCnt</b>, or <b>PartitionName</b> before submitting.
                    </div>
                )}
                <Form>
                    {/* Row 1: Start time + Duration */}
                    <Grid hasGutter>
                        <GridItem span={6}>
                            <FormGroup label="Start Time" fieldId="starttime">
                                <TextInput type="datetime-local" id="starttime" value={starttime} onChange={(_, v) => setStarttime(v)} />
                            </FormGroup>
                        </GridItem>
                        <GridItem span={6}>
                            <FormGroup label="Duration (minutes)" fieldId="duration">
                                <TextInput type="number" id="duration" value={duration} onChange={(_, v) => setDuration(v)} />
                            </FormGroup>
                        </GridItem>

                        {/* Row 2: Users + Partition */}
                        <GridItem span={6}>
                            <FormGroup label="Users" fieldId="user">
                                <Select
                  toggle={(toggleRef: React.Ref<MenuToggleElement>) => (
                      <MenuToggle ref={toggleRef} onClick={() => setIsUserOpen(!isUserOpen)}>
                          {selectedUsers.length ? selectedUsers.join(", ") : "Select users"}
                      </MenuToggle>
                  )}
                  onSelect={(_, value) => toggleUser(value as string)}
                  isOpen={isUserOpen}
                                >
                                    <SelectList>
                                        {users.map(u => (
                                            <SelectOption key={u} value={u} isSelected={selectedUsers.includes(u)}>
                                                {u}
                                            </SelectOption>
                                        ))}
                                    </SelectList>
                                </Select>
                            </FormGroup>
                        </GridItem>
                        <GridItem span={6}>
                            <FormGroup label="Partition" fieldId="partition">
                                <Select
                  toggle={(toggleRef: React.Ref<MenuToggleElement>) => (
                      <MenuToggle ref={toggleRef} onClick={() => setIsPartitionOpen(!isPartitionOpen)}>
                          {selectedPartition || "Select partition"}
                      </MenuToggle>
                  )}
                  onSelect={(_, value) => { setSelectedPartition(value as string); setIsPartitionOpen(false) }}
                  isOpen={isPartitionOpen}
                                >
                                    <SelectList>
                                        {partitions.map(p => (
                                            <SelectOption key={p} value={p}>{p}</SelectOption>
                                        ))}
                                    </SelectList>
                                </Select>
                            </FormGroup>
                        </GridItem>

                        {/* Row 3: Nodes + Node count + Core count */}
                        <GridItem span={6}>
                            <FormGroup label="Nodes" fieldId="nodes">
                                <Select
                  toggle={(toggleRef: React.Ref<MenuToggleElement>) => (
                      <MenuToggle ref={toggleRef} onClick={() => setIsNodeOpen(!isNodeOpen)}>
                          {selectedNodes.length ? selectedNodes.join(", ") : "Select nodes"}
                      </MenuToggle>
                  )}
                  onSelect={(_, value) => toggleNode(value as string)}
                  isOpen={isNodeOpen}
                                >
                                    <SelectList>
                                        {nodes.map(n => (
                                            <SelectOption key={n} value={n} isSelected={selectedNodes.includes(n)}>
                                                {n}
                                            </SelectOption>
                                        ))}
                                    </SelectList>
                                </Select>
                            </FormGroup>
                        </GridItem>
                        <GridItem span={3}>
                            <FormGroup label="Node Count" fieldId="nodecnt">
                                <TextInput type="number" id="nodecnt" value={nodecnt} onChange={(_, v) => setNodecnt(v)} />
                            </FormGroup>
                        </GridItem>
                        <GridItem span={3}>
                            <FormGroup label="Core Count" fieldId="corecnt">
                                <TextInput type="number" id="corecnt" value={corecnt} onChange={(_, v) => setCorecnt(v)} />
                            </FormGroup>
                        </GridItem>

                        {/* Row 4: Licenses + Burst buffer */}
                        <GridItem span={6}>
                            <FormGroup label="Licenses" fieldId="licenses">
                                <TextInput id="licenses" value={licenses} onChange={(_, v) => setLicenses(v)} />
                            </FormGroup>
                        </GridItem>
                        <GridItem span={6}>
                            <FormGroup label="Burst Buffer" fieldId="burstbuffer">
                                <TextInput id="burstbuffer" value={burstbuffer} onChange={(_, v) => setBurstbuffer(v)} />
                            </FormGroup>
                        </GridItem>

                        {/* Row 5: TRES */}
                        <GridItem span={12}>
                            <FormGroup label="TRES" fieldId="tres">
                                <TextInput id="tres" value={tres} onChange={(_, v) => setTres(v)} />
                            </FormGroup>
                        </GridItem>

                        {/* Flags inline */}
                        <GridItem span={12}>
                            <FormGroup label="Flags" fieldId="flags">
                                <Grid hasGutter md={2}>
                                    {flagsList.map(f => (
                                        <GridItem key={f}>
                                            <Checkbox
                        id={`flag-${f}`}
                        label={f}
                        isChecked={selectedFlags.includes(f)}
                        onChange={() => toggleFlag(f)}
                                            />
                                        </GridItem>
                                    ))}
                                </Grid>
                            </FormGroup>
                        </GridItem>
                    </Grid>
                </Form>
            </ModalBody>
            <ModalFooter>
                <Button key="confirm" variant="primary" onClick={handleSubmit}>Create</Button>
                <Button key="cancel" variant="link" onClick={onClose}>Cancel</Button>
            </ModalFooter>
        </Modal>
    );
};
