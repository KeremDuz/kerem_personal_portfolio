import { Request, Response } from "express";
import About from "../models/About";

// For About we usually just need one document, so we fetch the first one.
export const getAbout = async (req: Request, res: Response): Promise<void> => {
    try {
        const about = await About.findOne();
        res.json(about || {});
    } catch (error) {
        res.status(500).json({ error: "Sunucu hatası" });
    }
};

export const upsertAbout = async (req: Request, res: Response): Promise<void> => {
    try {
        // There is a single About row: update it, or create it the first time.
        const about = await About.findOne();
        if (about) {
            res.json(await About.update(about._id, req.body));
        } else {
            res.status(201).json(await About.create(req.body));
        }
    } catch (error) {
        console.error("About upsert error:", error);
        res.status(400).json({ error: "Geçersiz veri" });
    }
};
