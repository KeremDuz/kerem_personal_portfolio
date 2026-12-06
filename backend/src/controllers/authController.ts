import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User, { comparePassword, publicUser } from "../models/User";
import { AuthRequest } from "../middleware/auth";
import {
    adminSessionCookieName,
    clearSessionCookieOptions,
    sessionCookieOptions,
} from "../config/auth";

// POST /api/auth/login
export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            res.status(400).json({ error: "Kullanıcı adı ve şifre gerekli." });
            return;
        }

        const user = await User.findOne({ username });
        if (!user) {
            res.status(401).json({ error: "Geçersiz kullanıcı adı veya şifre." });
            return;
        }

        const isMatch = await comparePassword(password, user.password);
        if (!isMatch) {
            res.status(401).json({ error: "Geçersiz kullanıcı adı veya şifre." });
            return;
        }

        await User.update(user._id, { lastLogin: new Date() });

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            res.status(500).json({ error: "JWT secret tanımlanmamış." });
            return;
        }

        const token = jwt.sign(
            { userId: user._id },
            jwtSecret,
            { expiresIn: "12h" }
        );

        res.cookie(adminSessionCookieName(), token, sessionCookieOptions());
        res.json({
            user: {
                id: user._id,
                username: user.username,
                role: user.role,
            },
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: "Giriş sırasında hata oluştu." });
    }
};

// POST /api/auth/logout
export const logout = (_req: Request, res: Response): void => {
    res.clearCookie(adminSessionCookieName(), clearSessionCookieOptions());
    res.json({ message: "Oturum kapatıldı." });
};

// GET /api/auth/me
export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId;
        const user = userId ? await User.findById(userId) : null;

        if (!user) {
            res.status(404).json({ error: "Kullanıcı bulunamadı." });
            return;
        }

        res.json(publicUser(user));
    } catch (error) {
        res.status(500).json({ error: "Sunucu hatası." });
    }
};
