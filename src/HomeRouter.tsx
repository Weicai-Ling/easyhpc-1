// src/HomeRouter.tsx
import React from "react";
import { Spinner, Alert, Title, PageSection, Page, PageGroup, Gallery, Card, CardBody } from "@patternfly/react-core";
import { useRoleContext } from "./shared/context/RoleContext";
import { SelectedLinkProvider } from "./shared/context/SelectedLinkContext";
import { CustomPageHeader } from "./shared/components/CustomPageHeader";
import UserHome from "./roles/user/pages/UserHome";
import OperatorHome from "./roles/operator/pages/OperatorHome";
import AdminHome from "./roles/admin/pages/AdminHome";

export const HomeRouter: React.FC = () => {
    const { currentRole, originalRole, user, loading, error } = useRoleContext();

    if (loading) return <Spinner />;
    if (error) return <Alert variant="danger" title="Error">{error}</Alert>;

    if (originalRole === "Unknown") {
        return <Title headingLevel="h2">Your account is not yet registered. Please contact admin to register a role.</Title>;
    }

    if (originalRole === "User") {
        return <UserHome />;
    }

    const renderHomeByRole = () => {
        switch (currentRole) {
        case "Admin":
            return <AdminHome />;
        case "Operator":
            return <OperatorHome />;
        case "User":
            return <UserHome />;
        default:
            return <Title headingLevel="h2">Unsupported role: {currentRole}</Title>;
        }
    };

    return (
        <SelectedLinkProvider>
            <Page className='no-masthead-sidebar'>
                <PageGroup stickyOnBreakpoint={{ default: 'top' }}>
                    <PageSection style={{ paddingTop: 0, paddingBottom: 0 }} hasBodyWrapper={false}>
                        <CustomPageHeader />
                    </PageSection>
                </PageGroup>
                {renderHomeByRole()}
            </Page>
        </SelectedLinkProvider>
    );
};
