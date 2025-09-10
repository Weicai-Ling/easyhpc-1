import React, { useState } from "react";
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
import { Reservation, ReservationCommand } from "../../types/ReservationTypes";

interface EditModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    item: Reservation;
}

const flagsList = [
    "MAINT", "IGNORE_JOBS", "LICENSE_ONLY", "DAILY", "ANY_NODES", "SPEC_NODES", "TIME_FLOAT"
];

export const ReservationEditModal: React.FC<EditModalProps> = ({ isOpen, onClose, onSuccess, item }) => {
    const [starttime, setStarttime] = useState(item.start_time?.number
        ? new Date(item.start_time.number * 1000).toISOString()
                .slice(0, 16)
        : "");
    const [duration, setDuration] = useState("");
    const [selectedFlags, setSelectedFlags] = useState(item.flags || []);
    const [accounts, setAccounts] = useState<string[]>(
        Array.isArray(item.accounts) ? item.accounts : (typeof item.accounts === "string" && item.accounts.length > 0 ? item.accounts.split(",") : [])
    );
    const [users, setUsers] = useState<string[]>(
        Array.isArray(item.users) ? item.users : (typeof item.users === "string" && item.users.length > 0 ? item.users.split(",") : [])
    );
    const [showHelp, setShowHelp] = useState(false);
    const [isAccountOpen, setIsAccountOpen] = useState(false);
    const [isUserOpen, setIsUserOpen] = useState(false);

    // You may want to fetch accounts and users from backend here

    const toggleAccount = (account: string) => {
        setAccounts(prev =>
            prev.includes(account) ? prev.filter(a => a !== account) : [...prev, account]
        );
    };
    const toggleUser = (user: string) => {
        setUsers(prev =>
            prev.includes(user) ? prev.filter(u => u !== user) : [...prev, user]
        );
    };
    const toggleFlag = (flag: string) => {
        setSelectedFlags(prev =>
            prev.includes(flag) ? prev.filter(f => f !== flag) : [...prev, flag]
        );
    };

    const handleSubmit = () => {
        // Validation: show help if any required field is blank
        if (!starttime || !duration || users.length === 0 || accounts.length === 0 || selectedFlags.length === 0) {
            setShowHelp(true);
            return;
        }
        setShowHelp(false);
        const reservationCmd: ReservationCommand = {
            ReservationName: item.name,
            StartTime: starttime,
            Duration: duration,
            Users: users.join(","),
            Accounts: accounts.join(","),
            Flags: selectedFlags.join(","),
        };
        const cmdArgs = Object.entries(reservationCmd)
                .filter(([, v]) => v !== undefined && v !== "")
                .map(([k, v]) => `${k}=${v}`);
        console.log("Updating reservation with args: ", cmdArgs);
        cockpit.spawn(["scontrol", "update", ...cmdArgs], { superuser: "try" })
                .then(() => {
                    onSuccess();
                    onClose();
                })
                .catch(err => console.error("Reservation update failed", err));
    };

    return (
        <Modal
            variant='medium' isOpen={isOpen} onClose={onClose}
        >
            <ModalHeader title={`Edit Reservation: ${item.name}`} />
            <ModalBody>
                {showHelp && (
                    <div style={{ color: "red", marginBottom: "1em" }}>
                        Please fill in <b>Start Time</b>, <b>Duration</b>, <b>Accounts</b>, <b>Users</b>, and select at least one <b>Flag</b> before submitting.
                    </div>
                )}
                <Form>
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
                        <GridItem span={6}>
                            <FormGroup label="Accounts" fieldId="accounts">
                                <Select
                                    toggle={(toggleRef: React.Ref<MenuToggleElement>) => (
                                        <MenuToggle ref={toggleRef} onClick={() => setIsAccountOpen(!isAccountOpen)}>
                                            {accounts.length ? accounts.join(", ") : "Select accounts"}
                                        </MenuToggle>
                                    )}
                                    onSelect={(_, value) => toggleAccount(value as string)}
                                    isOpen={isAccountOpen}
                                >
                                    <SelectList>
                                        {/* Replace with actual account list */}
                                        {['account1', 'account2', 'account3'].map(a => (
                                            <SelectOption key={a} value={a} isSelected={accounts.includes(a)}>
                                                {a}
                                            </SelectOption>
                                        ))}
                                    </SelectList>
                                </Select>
                            </FormGroup>
                        </GridItem>
                        <GridItem span={6}>
                            <FormGroup label="Users" fieldId="users">
                                <Select
                                    toggle={(toggleRef: React.Ref<MenuToggleElement>) => (
                                        <MenuToggle ref={toggleRef} onClick={() => setIsUserOpen(!isUserOpen)}>
                                            {users.length ? users.join(", ") : "Select users"}
                                        </MenuToggle>
                                    )}
                                    onSelect={(_, value) => toggleUser(value as string)}
                                    isOpen={isUserOpen}
                                >
                                    <SelectList>
                                        {/* Replace with actual user list */}
                                        {['user1', 'user2', 'user3'].map(u => (
                                            <SelectOption key={u} value={u} isSelected={users.includes(u)}>
                                                {u}
                                            </SelectOption>
                                        ))}
                                    </SelectList>
                                </Select>
                            </FormGroup>
                        </GridItem>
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
                <Button key="confirm" variant="primary" onClick={handleSubmit}>Update</Button>
                <Button key="cancel" variant="link" onClick={onClose}>Cancel</Button>
            </ModalFooter>
        </Modal>
    );
};
