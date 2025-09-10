// src/shared/hooks/useSelectedComponent.ts
import { useAdminCardsData } from "../../roles/admin/hooks/useAdminCardsData";
import { useSelectedLinkContext } from "../context/SelectedLinkContext";
import { CardData, SubItem } from "../types/types";
import React from "react";

export const useSelectedComponent = (): {
  component: React.LazyExoticComponent<React.ComponentType<any>> | null;
  card?: CardData;
  subItem?: SubItem;
} => {
    const { selectedLink } = useSelectedLinkContext();
    const cardsData = useAdminCardsData();

    if (!selectedLink) return { component: null };

    for (const card of cardsData) {
        if (card.link === selectedLink) return { component: card.component, card };
        for (const sub of card.subItems) {
            if (sub.link === selectedLink) return {
                component: sub.component,
                card,
                subItem: sub
            };
        }
    }

    return { component: null };
};
