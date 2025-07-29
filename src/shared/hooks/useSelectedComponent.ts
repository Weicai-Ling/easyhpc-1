import { useSelectedLinkContext } from "../context/SelectedLinkContext";
import { resolveComponentWithMeta } from "../utils/resolveComponentWithMeta";

export const useSelectedComponent = () => {
    const { selectedLink } = useSelectedLinkContext();
    return resolveComponentWithMeta(selectedLink);
};
