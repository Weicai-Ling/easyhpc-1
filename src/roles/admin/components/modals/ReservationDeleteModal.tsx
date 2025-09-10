// src/roles/admin/components/modals/ReservationDeleteModal.tsx
import React from "react";
import { Modal, Button, ModalFooter, ModalHeader } from "@patternfly/react-core";
import cockpit from "cockpit";

const _ = cockpit.gettext;

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  item: { name: string };
}

export const ReservationDeleteModal = ({ isOpen, onClose, onSuccess, item }: DeleteModalProps) => {
    const handleDelete = () => {
        cockpit
                .spawn(["scontrol", "delete", `ReservationName=${item.name}`], { superuser: "try" })
                .then(() => {
                    onSuccess();
                })
                .catch((err) => {
                    console.error("Delete Reservation failed:", err, "itemname: ", item.name);
                });
    };

    return (
        <Modal
      title={_("Delete Reservation")}
      isOpen={isOpen}
      onClose={onClose}
      variant="small"
        >
            <ModalHeader>
                {_("Are you sure you want to delete Reservation “{0}”?").replace("{0}", item.name)}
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
