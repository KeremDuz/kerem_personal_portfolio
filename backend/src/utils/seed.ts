import "../config/loadEnv";
import connectDatabase from "../config/database";
import User, { hashPassword } from "../models/User";

/** Creates the admin user from ADMIN_USERNAME / ADMIN_PASSWORD, once. */
const seedAdmin = async () => {
    try {
        await connectDatabase();
        console.log("✅ Veritabanına bağlanıldı.");

        const adminUsername = process.env.ADMIN_USERNAME || "admin";
        if (await User.findOne({ username: adminUsername })) {
            console.log("ℹ️  Admin kullanıcısı zaten mevcut. Atlanıyor.");
            process.exit(0);
        }

        const adminPassword = process.env.ADMIN_PASSWORD;
        if (!adminPassword) {
            console.error("❌ ADMIN_PASSWORD tanımlanmamış. .env dosyasını kontrol edin.");
            process.exit(1);
        }

        await User.create({
            username: adminUsername,
            password: await hashPassword(adminPassword),
            role: "admin",
        });
        console.log(`✅ Admin kullanıcısı oluşturuldu: ${adminUsername}`);
        process.exit(0);
    } catch (error) {
        console.error("❌ Seed hatası:", error);
        process.exit(1);
    }
};

seedAdmin();
