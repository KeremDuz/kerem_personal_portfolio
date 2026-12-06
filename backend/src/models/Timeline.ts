import { createRepository } from "../db/repository";

export interface ITimeline {
    year: string;
    title: string;
    subtitle: string;
    description: string;
    type: "education" | "work" | "certification";
    tags: string[];
    order: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const Timeline = createRepository<ITimeline>({
    table: "timelines",
    columns: {
        year: "value", title: "value", subtitle: "value", description: "value", type: "value",
        tags: "value", order: "value", isActive: "value",
    },
    timestamps: true,
    orderBy: `"order" ASC, "createdAt" DESC`,
});

export default Timeline;
