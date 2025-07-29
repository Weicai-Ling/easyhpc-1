import React from "react";
import {
    Page,
    PageSection,
    PageSectionVariants,
    Title,
    Gallery,
    GalleryItem,
    Card,
    CardTitle,
    CardBody,
    CardFooter,
    Button,
} from "@patternfly/react-core";

import { PartitionsModal } from "../components/modals/PartitionsModal";
import { NodesModal } from "../components/modals/NodesModal";
import { JobsModal } from "../components/modals/JobsModal";
import { UsersModal } from "../components/modals/UsersModal";
import { AccountsModal } from "../components/modals/AccountsModal";
import cockpit from 'cockpit';

const _ = cockpit.gettext;

const AdminHome: React.FC = () => {
//   const { t: _ } = useTranslation();

    const [isPartitionsOpen, setPartitionsOpen] = React.useState(false);
    const [isNodesOpen, setNodesOpen] = React.useState(false);
    const [isJobsOpen, setJobsOpen] = React.useState(false);
    const [isUsersOpen, setUsersOpen] = React.useState(false);
    const [isAccountsOpen, setAccountsOpen] = React.useState(false);

    return (
        <>
            <PageSection variant={PageSectionVariants.light}>
                <Title headingLevel="h1" size="2xl">
                    {_('Slurm Administrator Dashboard')}
                </Title>
                <p>{_('Manage partitions, nodes, jobs, users, and accounts for your HPC cluster.')}</p>
            </PageSection>

            <PageSection variant={PageSectionVariants.default} isFilled>
                <Gallery hasGutter minWidths={{ default: "300px" }}>
                    <GalleryItem>
                        <Card className="hover:shadow-md transition-shadow duration-200 cursor-pointer">
                            <CardTitle>{_('Partitions')}</CardTitle>
                            <CardBody>{_('View and manage Slurm partitions.')}</CardBody>
                            <CardFooter>
                                <Button onClick={() => setPartitionsOpen(true)}>{_('Manage')}</Button>
                            </CardFooter>
                        </Card>
                    </GalleryItem>

                    <GalleryItem>
                        <Card className="hover:shadow-md transition-shadow duration-200 cursor-pointer">
                            <CardTitle>{_('Nodes')}</CardTitle>
                            <CardBody>{_('Monitor and control compute nodes.')}</CardBody>
                            <CardFooter>
                                <Button onClick={() => setNodesOpen(true)}>{_('Manage')}</Button>
                            </CardFooter>
                        </Card>
                    </GalleryItem>

                    <GalleryItem>
                        <Card className="hover:shadow-md transition-shadow duration-200 cursor-pointer">
                            <CardTitle>{_('Jobs')}</CardTitle>
                            <CardBody>{_('Inspect and control Slurm jobs.')}</CardBody>
                            <CardFooter>
                                <Button onClick={() => setJobsOpen(true)}>{_('Manage')}</Button>
                            </CardFooter>
                        </Card>
                    </GalleryItem>

                    <GalleryItem>
                        <Card className="hover:shadow-md transition-shadow duration-200 cursor-pointer">
                            <CardTitle>{_('Users')}</CardTitle>
                            <CardBody>{_('Manage Slurm users and their privileges.')}</CardBody>
                            <CardFooter>
                                <Button onClick={() => setUsersOpen(true)}>{_('Manage')}</Button>
                            </CardFooter>
                        </Card>
                    </GalleryItem>

                    <GalleryItem>
                        <Card className="hover:shadow-md transition-shadow duration-200 cursor-pointer">
                            <CardTitle>{_('Accounts')}</CardTitle>
                            <CardBody>{_('Handle Slurm accounts and associations.')}</CardBody>
                            <CardFooter>
                                <Button onClick={() => setAccountsOpen(true)}>{_('Manage')}</Button>
                            </CardFooter>
                        </Card>
                    </GalleryItem>
                </Gallery>
            </PageSection>

            {/* Modals */}
            <PartitionsModal isOpen={isPartitionsOpen} onClose={() => setPartitionsOpen(false)} />
            <NodesModal isOpen={isNodesOpen} onClose={() => setNodesOpen(false)} />
            <JobsModal isOpen={isJobsOpen} onClose={() => setJobsOpen(false)} />
            <UsersModal isOpen={isUsersOpen} onClose={() => setUsersOpen(false)} />
            <AccountsModal isOpen={isAccountsOpen} onClose={() => setAccountsOpen(false)} />
        </>
    );
};

export default AdminHome;
