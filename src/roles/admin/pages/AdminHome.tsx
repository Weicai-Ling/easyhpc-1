// src/roles/admin/pages/AdminHome.tsx
import React, { Suspense } from "react";
import { useSelectedLinkContext } from "../../../shared/context/SelectedLinkContext";
// import { cardsData } from "../data/cardsData";
import { useAdminCardsData } from "../hooks/useAdminCardsData";
import {
    Card, CardTitle, CardHeader, CardBody, Gallery, GalleryItem, Flex,
    FlexItem, Button, Title, PageSection,
} from "@patternfly/react-core";

import { SubItem } from "../../../shared/types/types";
import { useSelectedComponent } from "../../../shared/hooks/useSelectedComponent";

const AdminHome: React.FC = () => {
    const cardsData = useAdminCardsData();
    const { selectedLink, setSelectedLink } = useSelectedLinkContext();
    const { component: SelectedComponent } = useSelectedComponent();

    const handleCardClick = (link: string) => {
        setSelectedLink(link);
    };

    const handleSubItemClick = (link: string) => {
        setSelectedLink(link);
    };

    const renderSubItem = (subItem: SubItem) => (
        <Flex key={subItem.subtitle} spaceItems={{ default: 'spaceItemsSm' }}>
            <FlexItem>{subItem.icon}</FlexItem>
            <Button variant="link" isInline onClick={() => handleSubItemClick(subItem.link)}>
                {subItem.count} {subItem.subtitle}
            </Button>
        </Flex>
    );

    return (
        <PageSection>
            {selectedLink
                ? (
                    <Suspense fallback={<div>Loading...</div>}>
                        {SelectedComponent && <SelectedComponent />}
                    </Suspense>
                )
                : (
                    <Gallery hasGutter>
                        {cardsData.map((card) => (
                            <GalleryItem key={card.title}>
                                <Card isCompact>
                                    <CardHeader
                                        className="card-header-hover"
                                        onClick={() => handleCardClick(card.link)}
                                    >
                                        <CardTitle>{card.title}</CardTitle>
                                    </CardHeader>
                                    <CardBody>
                                        {card.subItems.length > 0
                                            ? (
                                                <Flex justifyContent={{ default: 'justifyContentSpaceAround' }}>
                                                    {card.subItems.map(renderSubItem)}
                                                </Flex>
                                            )
                                            : (
                                                <Title headingLevel="h6" sizes="sm">No sub items</Title>
                                            )}
                                    </CardBody>
                                </Card>
                            </GalleryItem>
                        ))}
                    </Gallery>
                )}
        </PageSection>
    );
};

export default AdminHome;
