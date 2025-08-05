// src/roles/admin/components/AddClusterModal.tsx

import React, { useState } from "react";
import cockpit from "cockpit";
import {
    Button,
    Card,
    CardBody,
    Form,
    FormGroup,
    Modal,
    ModalFooter,
    ModalHeader,
    TextInput,
} from "@patternfly/react-core";

interface AddClusterDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddClusterModal: React.FC<AddClusterDialogProps> = ({
    isOpen,
    onClose,
    onSuccess,
}) => {
    const [name, setName] = useState("");
    const [maxJobs, setMaxJobs] = useState("");
    const [maxWall, setMaxWall] = useState("");

    const handleSubmit = async () => {
        const args = [
            "sacctmgr",
            "add",
            "cluster",
            `name=${name}`,
            ...(maxJobs ? [`maxjobs=${maxJobs}`] : []),
            ...(maxWall ? [`maxwall=${maxWall}`] : []),
            "--immediate",
        ];

        try {
            await cockpit.spawn(args, { superuser: "try" });
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Failed to add cluster:", error);
            alert("Failed to add cluster. See console for details.");
        }
    };

    return (

        <Modal
  title="Add Cluster"
  isOpen={isOpen}
            onClose={onClose}
             variant="medium"
        >
            <ModalHeader title="Add Cluster" />
            <Card style={{ maxWidth: "90vw", width: "95%", margin: "0.5rem 0.5rem" }}>
                <CardBody>
                    <Form isWidthLimited>
                        <FormGroup label="Cluster Name" isRequired fieldId="name">
                            <TextInput
            id="name"
            value={name}
            isRequired
            onChange={(_, val) => setName(val)}
                            />
                        </FormGroup>
                        <FormGroup label="Max Jobs" fieldId="maxJobs">
                            <TextInput
            id="maxJobs"
            value={maxJobs}
            onChange={(_, val) => setMaxJobs(val)}
                            />
                        </FormGroup>
                        <FormGroup label="Max Wall Time (minutes)" fieldId="maxWall">
                            <TextInput
            id="maxWall"
            value={maxWall}
            onChange={(_, val) => setMaxWall(val)}
                            />
                        </FormGroup>
                    </Form>
                </CardBody>
            </Card>
            <ModalFooter>
                <Button variant="primary" onClick={handleSubmit}>Add</Button>
                <Button variant="link" onClick={onClose}>Cancel</Button>
            </ModalFooter>
        </Modal>

    );
};
