// src/roles/admin/components/modals/DeleteClusterModal.tsx
import React from "react";
import { Modal, Button, ModalFooter, ModalHeader } from "@patternfly/react-core";
import cockpit from "cockpit";

const _ = cockpit.gettext;

interface DeleteClusterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  cluster: { name: string };
}

export const DeleteClusterModal = ({ isOpen, onClose, onSuccess, cluster }: DeleteClusterModalProps) => {
    const handleDelete = () => {
        cockpit
                .spawn(["sacctmgr", "--immediate", "delete", "cluster", "where", `name=${cluster.name}`], { superuser: "try" })
                .then(() => {
                    onSuccess();
                })
                .catch((err) => {
                    console.error("Delete cluster failed:", err);
                });
    };

    return (
        <Modal
      title={_("Delete Cluster")}
      isOpen={isOpen}
      onClose={onClose}
      variant="small"
        >
            <ModalHeader>
                {_("Are you sure you want to delete cluster “{0}”?").replace("{0}", cluster.name)}
            </ModalHeader>
            <ModalFooter>
                <Button key="delete" variant="danger" onClick={handleDelete}>
                    {_("Delete")}
                </Button>
                <Button key="cancel" variant="link" onClick={onClose}>
                    {_("Cancel")}
                </Button>
            </ModalFooter>
        </Modal>
    );
};
