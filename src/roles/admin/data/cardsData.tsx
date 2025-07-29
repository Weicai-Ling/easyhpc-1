import { CardData } from "../../../shared/types";
import React, { lazy } from "react";
import { ShieldAltIcon, CogsIcon, UserIcon } from "@patternfly/react-icons";

export const cardsData: CardData[] = [
    {
        title: "Clusters",
        link: "/admin/clusters",
        component: React.lazy(() => import("../components/Clusters")),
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
                count: 3,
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
];
