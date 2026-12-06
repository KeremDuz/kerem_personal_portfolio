import { createRepository } from "../db/repository";

export interface ICertificate {
    title: string;
    issuer: string;
    date: string;
    color: string;
    icon: "shield" | "code" | "globe" | "award";
    image?: string | null;
    link?: string | null;
    order: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const Certificate = createRepository<ICertificate>({
    table: "certificates",
    columns: {
        title: "value", issuer: "value", date: "value", color: "value", icon: "value",
        image: "value", link: "value", order: "value", isActive: "value",
    },
    timestamps: true,
    orderBy: `"order" ASC, "createdAt" ASC`,
});

export default Certificate;
