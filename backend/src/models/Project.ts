import { createRepository } from "../db/repository";

export interface IProject {
    title: string;
    description: string;
    tags: string[];
    icon: "shield" | "code" | "terminal" | "wifi" | "lock" | "database" | "globe";
    link: string;
    order: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const Project = createRepository<IProject>({
    table: "projects",
    columns: {
        title: "value", description: "value", tags: "value", icon: "value",
        link: "value", order: "value", isActive: "value",
    },
    timestamps: true,
    orderBy: `"order" ASC, "createdAt" ASC`,
});

export default Project;
