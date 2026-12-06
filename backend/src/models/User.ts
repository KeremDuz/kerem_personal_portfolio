import bcrypt from "bcryptjs";
import { createRepository } from "../db/repository";

export interface IUser {
    username: string;
    /** bcrypt hash, never the plain password. */
    password: string;
    role: "admin";
    lastLogin?: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const users = createRepository<IUser>({
    table: "users",
    columns: { username: "value", password: "value", role: "value", lastLogin: "value" },
    timestamps: true,
    orderBy: `"createdAt" ASC`,
});

export async function hashPassword(plain: string): Promise<string> {
    return bcrypt.hash(plain, await bcrypt.genSalt(12));
}

export function comparePassword(candidate: string, hash: string): Promise<boolean> {
    return bcrypt.compare(candidate, hash);
}

/** A user as the API shows it: everything but the password hash. */
export function publicUser<T extends { password?: string }>(user: T): Omit<T, "password"> {
    const { password: _password, ...rest } = user;
    return rest;
}

export default users;
