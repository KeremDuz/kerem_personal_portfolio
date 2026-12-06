import { createRepository } from "../db/repository";

export interface IMediaItem {
    type: "image" | "video";
    src: string;
    caption?: string;
}

export interface ITravel {
    lat: number;
    lng: number;
    label: string;
    country: string;
    description: string;
    image: string;
    color: string;
    media: IMediaItem[];
    order: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const Travel = createRepository<ITravel>({
    table: "travels",
    columns: {
        lat: "value", lng: "value", label: "value", country: "value", description: "value",
        image: "value", color: "value", media: "json", order: "value", isActive: "value",
    },
    timestamps: true,
    orderBy: `"order" ASC, "createdAt" ASC`,
});

export default Travel;
