// src/shared/components/CustomPageHeader.tsx
import React from "react";
import { Breadcrumb, BreadcrumbItem, Flex, FlexItem } from "@patternfly/react-core";
import { useRoleContext } from "../context/RoleContext";
import { useSelectedLinkContext } from "../context/SelectedLinkContext";
// import { cardsData } from "../../roles/admin/data/cardsData_nouse"; // Adjust path if needed
import { CardData, SubItem } from "../types/types";
import { RoleSwitcher } from "../../RoleSwitcher";
import { useAdminCardsData } from "../../roles/admin/hooks/useAdminCardsData";

export const CustomPageHeader: React.FC = () => {
    const { currentRole } = useRoleContext();
    const { selectedLink, setSelectedLink } = useSelectedLinkContext();

    let currentCard: CardData | undefined;
    let currentSubItem: SubItem | undefined;
    const cardsData = useAdminCardsData();

    for (const card of cardsData) {
        if (card.link === selectedLink) {
            currentCard = card;
            break;
        }
        const foundSub = card.subItems.find(sub => sub.link === selectedLink);
        if (foundSub) {
            currentCard = card;
            currentSubItem = foundSub;
            break;
        }
    }

    return (
        <Flex
            alignItems={{ default: "alignItemsCenter" }}
            justifyContent={{ default: "justifyContentSpaceBetween" }}
        >
            <FlexItem>
                <Breadcrumb>
                    <BreadcrumbItem
                        to="#"
                        onClick={() => setSelectedLink(null)}
                        isActive={!selectedLink}
                    >
                        {currentRole} Home
                    </BreadcrumbItem>
                    {currentCard && (
                        <BreadcrumbItem
                            to="#"
                            onClick={() => setSelectedLink(currentCard!.link)}
                            isActive={!currentSubItem}
                        >
                            {currentCard.title}
                        </BreadcrumbItem>
                    )}
                    {currentSubItem && (
                        <BreadcrumbItem isActive>
                            {currentSubItem.subtitle}
                        </BreadcrumbItem>
                    )}
                </Breadcrumb>
            </FlexItem>
            <FlexItem>
                <RoleSwitcher />
            </FlexItem>
        </Flex>
    );
};
