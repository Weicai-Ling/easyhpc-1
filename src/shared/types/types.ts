export type SubItem = {
    subtitle: string,
    icon?: React.ReactNode,
    count?: number,
    status: string,
    link: string,
    component: React.LazyExoticComponent<React.ComponentType<any>>,
};

export type CardData = {
    title: string,
    icon?: React.ReactNode,
    link: string,
    component: React.LazyExoticComponent<React.ComponentType<any>>,
    subItems: SubItem[],
};
