import React, { useEffect, useState } from "react";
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

const _ = cockpit.gettext;

interface EditClusterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  cluster: {
    name: string;
    defaultqos?: string;
    maxjobs?: string;
    maxwall?: string;
  };
}

export const EditClusterModal: React.FC<EditClusterModalProps> = ({
    isOpen,
    onClose,
    onSuccess,
    cluster,
}) => {
    const [newName, setNewName] = useState(cluster.name);
    const [defaultQOS, setDefaultQOS] = useState(cluster.defaultqos || "");
    const [maxJobs, setMaxJobs] = useState(cluster.maxjobs || "");
    const [maxWall, setMaxWall] = useState(cluster.maxwall || "");

    // When modal opens or cluster changes, update input state
    useEffect(() => {
        if (isOpen) {
            setNewName(cluster.name);
            // setDefaultQOS(cluster.defaultqos || "");
            setMaxJobs(cluster.maxjobs || "");
            setMaxWall(cluster.maxwall || "");
        }
    }, [isOpen, cluster]);

    const handleSubmit = async () => {
        const args = [
            "sacctmgr",
            "modify",
            "cluster",
            "where",
            `name=${cluster.name}`,
            "set",
            ...(newName && newName !== cluster.name ? [`name=${newName}`] : []),
            // ...(defaultQOS ? [`defaultqos=${defaultQOS}`] : []),
            ...(maxJobs ? [`maxjobs=${maxJobs}`] : []),
            ...(maxWall ? [`maxwall=${maxWall}`] : []),
            "--immediate",
        ];

        try {
            await cockpit.spawn(args, { superuser: "try" });
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Failed to edit cluster:", error);
            alert("Failed to edit cluster. See console for details.");
        }
    };

    return (
        <Modal title={_("Edit Cluster")} isOpen={isOpen} onClose={onClose} variant="medium">
            <ModalHeader title={_("Edit Cluster")} />
            <Card style={{ maxWidth: "90vw", width: "95%", margin: "0.5rem 0.5rem" }}>
                <CardBody>
                    <Form isWidthLimited>
                        <FormGroup label={_("Cluster Name")} isRequired fieldId="name">
                            <TextInput
                id="name"
                value={newName}
                isRequired
                onChange={(_, val) => setNewName(val)}
                            />
                        </FormGroup>
                        <FormGroup label={_("Default QOS")} fieldId="defaultQOS">
                            <TextInput
                id="defaultQOS"
                value={defaultQOS}
                onChange={(_, val) => setDefaultQOS(val)}
                            />
                        </FormGroup>
                        <FormGroup label={_("Max Jobs")} fieldId="maxJobs">
                            <TextInput
                id="maxJobs"
                value={maxJobs}
                onChange={(_, val) => setMaxJobs(val)}
                            />
                        </FormGroup>
                        <FormGroup label={_("Max Wall Time (minutes)")} fieldId="maxWall">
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
                <Button variant="primary" onClick={handleSubmit}>
                    {_("Save")}
                </Button>
                <Button variant="link" onClick={onClose}>
                    {_("Cancel")}
                </Button>
            </ModalFooter>
        </Modal>
    );
};
