import { createRepository } from "../db/repository";

export interface IAbout {
    terminal_title: string;
    p1_1: string;
    p1_2: string;
    p1_3: string;
    p2: string;
    p3: string;
    focusLabel: string;
    focusValue: string;
    expertiseLabel: string;
    expertiseValue: string;
    locationLabel: string;
    locationValue: string;
    fuelLabel: string;
    fuelValue: string;
    createdAt: Date;
    updatedAt: Date;
}

const About = createRepository<IAbout>({
    table: "about",
    columns: {
        terminal_title: "value", p1_1: "value", p1_2: "value", p1_3: "value", p2: "value", p3: "value",
        focusLabel: "value", focusValue: "value", expertiseLabel: "value", expertiseValue: "value",
        locationLabel: "value", locationValue: "value", fuelLabel: "value", fuelValue: "value",
    },
    timestamps: true,
    orderBy: `"createdAt" ASC`,
});

export default About;
