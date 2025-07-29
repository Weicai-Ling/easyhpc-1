// src/utils/resolveComponentWithMeta.ts
import { cardsData } from "../../roles/admin/data/cardsData";
import { CardData, SubItem } from "../types";

export function resolveComponentWithMeta(link: string | null): {
  component: React.LazyExoticComponent<React.ComponentType<any>> | null;
  card?: CardData;
  subItem?: SubItem;
} {
    if (!link) return { component: null };
    for (const card of cardsData) {
        if (card.link === link) return { component: card.component, card };
        for (const sub of card.subItems) {
            if (sub.link === link) return { component: sub.component, card, subItem: sub };
        }
    }
    return { component: null };
}
