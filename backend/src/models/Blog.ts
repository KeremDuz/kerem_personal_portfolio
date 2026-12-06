import { createRepository } from "../db/repository";

export interface IBlog {
    title: string;
    excerpt: string;
    content: string;
    date: string;
    category: "ctf" | "security" | "travel" | "dev";
    readTime: string;
    tags: string[];
    link: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const Blog = createRepository<IBlog>({
    table: "blogs",
    columns: {
        title: "value", excerpt: "value", content: "value", date: "value", category: "value",
        readTime: "value", tags: "value", link: "value", isActive: "value",
    },
    timestamps: true,
    orderBy: `"createdAt" DESC`,
});

export default Blog;
