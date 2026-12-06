import { Request, Response } from "express";
import Timeline from "../models/Timeline";

export const getAllTimelines = async (req: Request, res: Response): Promise<void> => {
    try {
        const timelines = await Timeline.list({ activeOnly: true });
        res.json(timelines);
    } catch (error) {
        res.status(500).json({ error: "Sunucu hatası" });
    }
};

export const getAllAdmin = async (req: Request, res: Response): Promise<void> => {
    try {
        const timelines = await Timeline.list();
        res.json(timelines);
    } catch (error) {
        res.status(500).json({ error: "Sunucu hatası" });
    }
};

export const createTimeline = async (req: Request, res: Response): Promise<void> => {
    try {
        const savedTimeline = await Timeline.create(req.body);
        res.status(201).json(savedTimeline);
    } catch (error) {
        res.status(400).json({ error: "Geçersiz veri" });
    }
};

export const updateTimeline = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const timeline = await Timeline.update(String(id), req.body);
        if (!timeline) {
            res.status(404).json({ error: "Timeline bulunamadı" });
            return;
        }
        res.json(timeline);
    } catch (error) {
        res.status(400).json({ error: "Geçersiz veri" });
    }
};

export const deleteTimeline = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const timeline = await Timeline.remove(String(id));
        if (!timeline) {
            res.status(404).json({ error: "Timeline bulunamadı" });
            return;
        }
        res.json({ message: "Timeline başarıyla silindi" });
    } catch (error) {
        res.status(500).json({ error: "Sunucu hatası" });
    }
};
