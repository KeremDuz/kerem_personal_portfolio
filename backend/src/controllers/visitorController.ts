import { Request, Response } from "express";
import Visitor from "../models/Visitor";

// GET /api/admin/visitors — Admin: Get visitors with pagination
export const getVisitors = async (req: Request, res: Response): Promise<void> => {
    try {
        const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 50));
        const skip = (page - 1) * limit;

        const [visitors, total] = await Promise.all([
            Visitor.groupedByIp(limit, skip),
            Visitor.countUniqueIps(),
        ]);

        res.json({
            visitors,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error("Visitor getAll error:", error);
        res.status(500).json({ error: "Ziyaretçi verileri yüklenirken hata oluştu." });
    }
};

// GET /api/admin/visitors/stats — Admin: Dashboard stats
export const getVisitorStats = async (_req: Request, res: Response): Promise<void> => {
    try {
        const now = new Date();

        // Today
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        // This week (last 7 days)
        const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        // This month
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

        const [totalVisitors, todayVisitors, weekVisitors, monthVisitors, uniqueIPs, recentVisitors, topPages, topCountries] =
            await Promise.all([
                Visitor.count(),
                Visitor.count(todayStart),
                Visitor.count(weekStart),
                Visitor.count(monthStart),
                Visitor.countUniqueIps(),
                Visitor.recent(10),
                Visitor.topPages(10),
                Visitor.topCountries(10),
            ]);

        res.json({
            total: totalVisitors,
            today: todayVisitors,
            thisWeek: weekVisitors,
            thisMonth: monthVisitors,
            uniqueIPs,
            recentVisitors,
            topPages,
            topCountries,
        });
    } catch (error) {
        console.error("Visitor stats error:", error);
        res.status(500).json({ error: "İstatistikler yüklenirken hata oluştu." });
    }
};

// DELETE /api/admin/visitors — Admin: Clear old visitors
export const clearOldVisitors = async (req: Request, res: Response): Promise<void> => {
    try {
        const days = Math.min(3_650, Math.max(1, parseInt(req.query.days as string, 10) || 90));
        const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

        const deleted = await Visitor.deleteOlderThan(cutoff);
        res.json({ message: `${deleted} eski kayıt silindi.` });
    } catch (error) {
        console.error("Visitor clearOld error:", error);
        res.status(500).json({ error: "Temizleme sırasında hata oluştu." });
    }
};
