// src/roles/admin/pages/AdminHome.tsx
import React, { Suspense } from "react";
import { useSelectedLinkContext } from "../../../shared/context/SelectedLinkContext";
import { cardsData } from "../data/cardsData";
import {
    Card,
    CardTitle,
    CardHeader,
    CardBody,
    Gallery,
    GalleryItem,
    Flex,
    FlexItem,
    Button,
    Title,
    Content,
    PageSection,
} from "@patternfly/react-core";

import { SubItem } from "../../../shared/types";
import { useSelectedComponent } from "../../../shared/hooks/useSelectedComponent";

const AdminHome: React.FC = () => {
    const { selectedLink, setSelectedLink } = useSelectedLinkContext();
    const { component: SelectedComponent } = useSelectedComponent();

    const handleCardClick = (link: string) => {
        setSelectedLink(link);
    };

    const handleSubItemClick = (link: string) => {
        setSelectedLink(link);
    };

    const renderSubItem = (subItem: SubItem) => (
        <Flex key={subItem.subtitle} alignItems={{ default: "alignItemsCenter" }}>
            <FlexItem>{subItem.icon}</FlexItem>
            <FlexItem>
                <Button variant="link" isInline onClick={() => handleSubItemClick(subItem.link)}>
                    {subItem.subtitle}
                </Button>
            </FlexItem>
            <FlexItem grow={{ default: "grow" }} />
            <FlexItem>
                <Title headingLevel="h6" size="sm">{subItem.count}</Title>
            </FlexItem>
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
                                <Card isSelectable isLarge style={{ cursor: "pointer" }}>
                                    <CardHeader onClick={() => handleCardClick(card.link)}>
                                        <CardTitle>{card.title}</CardTitle>
                                    </CardHeader>
                                    <CardBody>
                                        <Content>
                                            {card.subItems.length > 0
                                                ? (
                                                    <Flex direction={{ default: "column" }}>
                                                        {card.subItems.map(renderSubItem)}
                                                    </Flex>
                                                )
                                                : (
                                                    <Title headingLevel="h6" size="sm">No sub items</Title>
                                                )}
                                        </Content>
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
