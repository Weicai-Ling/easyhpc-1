import React, { lazy } from "react";
import { useClusterCount } from "./useClusterCount";
import { ShieldAltIcon, CogsIcon, UserIcon } from "@patternfly/react-icons";
import { CardData } from "../../../shared/types/types";

export const useAdminCardsData = (): CardData[] => {
    const clusterCount = useClusterCount();

    return [
        {
            title: "Clusters",
            link: "/admin/clusters",
            component: lazy(() => import("../pages/ClustersList")),
            subItems: [
                {
                    subtitle: "Cluster",
                    icon: <ShieldAltIcon />,
                    count: clusterCount ?? 0,
                    status: "active",
                    link: "/admin/clusters/cluster",
                    component: lazy(() => import("../pages/ClustersList")),
                },
            ],
        },
        {
            title: "Reservations",
            link: "/admin/Reservations",
            component: lazy(() => import("../pages/ReservationsList")),
            subItems: [],
        },
        {
            title: "Jobs",
            link: "/admin/jobs",
            component: lazy(() => import("../components/Clusters")),
            subItems: [],
        },
        {
            title: "Accounts",
            link: "/admin/accounts",
            component: lazy(() => import("../components/Clusters")),
            subItems: [
                {
                    subtitle: "Admin",
                    icon: <ShieldAltIcon />,
                    count: clusterCount ?? 0,
                    status: "active",
                    link: "/admin/accounts/admin",
                    component: lazy(() => import("../components/Clusters")),
                },
                {
                    subtitle: "Operator",
                    icon: <CogsIcon />,
                    count: 3,
                    status: "active",
                    link: "/admin/accounts/operator",
                    component: lazy(() => import("../components/Clusters")),
                },
                {
                    subtitle: "User",
                    icon: <UserIcon />,
                    count: 20,
                    status: "active",
                    link: "/admin/accounts/user",
                    component: lazy(() => import("../components/Clusters")),
                },
            ],
        },
        {
            title: "Reports",
            link: "/admin/reports",
            component: lazy(() => import("../components/Clusters")),
            subItems: [],
        },
    // Add more cards here as needed...
    ];
};
