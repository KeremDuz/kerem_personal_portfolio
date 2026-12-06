import type { LucideIcon } from "lucide-react";
import {
    Bot,
    Brain,
    Building2,
    Calculator,
    CalendarCheck,
    Camera,
    Car,
    Dumbbell,
    Globe,
    GraduationCap,
    Heart,
    Hotel,
    MapPin,
    PawPrint,
    QrCode,
    Salad,
    Scale,
    Scissors,
    Search,
    ShieldCheck,
    ShoppingBag,
    Smile,
    Sparkles,
    Stethoscope,
    UtensilsCrossed,
} from "lucide-react";

type Localized = { tr: string; en: string };

export interface WebService {
    icon: LucideIcon;
    title: Localized;
    description: Localized;
}

export interface Sector {
    icon: LucideIcon;
    label: Localized;
}

export interface ProcessStep {
    title: Localized;
    description: Localized;
}

/** What I offer to businesses, shown on the projects page. */
export const webServices: WebService[] = [
    {
        icon: Globe,
        title: { tr: "Mesleğinize özel web sitesi", en: "A website made for your trade" },
        description: {
            tr: "Mesleğinize özel, telefonda da hızlı açılan, müşterinize güven veren bir site.",
            en: "A site made for your trade that loads fast on phones and earns trust at first glance.",
        },
    },
    {
        icon: Search,
        title: { tr: "SEO ile Google'da üst sıralar", en: "SEO to rank higher on Google" },
        description: {
            tr: "Şehrinizde hizmetinizi arayanlar sizi Google'da bulsun: teknik ve yerel SEO.",
            en: "Technical and local SEO so people searching in your city find you on Google.",
        },
    },
    {
        icon: MapPin,
        title: { tr: "Google Haritalar & İşletme Profili", en: "Google Maps & Business Profile" },
        description: {
            tr: "İşletme profiliniz haritada doğru görünür; yol tarifi ve yorumlar düzenli.",
            en: "Your business profile shows up right on the map, with directions and reviews in order.",
        },
    },
    {
        icon: Bot,
        title: { tr: "Yapay zeka asistanı", en: "AI assistant" },
        description: {
            tr: "Soruları 7/24 yanıtlar, randevu ve teklif taleplerini sizin için toplar.",
            en: "Answers questions 24/7 and collects booking and quote requests for you.",
        },
    },
    {
        icon: CalendarCheck,
        title: { tr: "Online randevu & rezervasyon", en: "Online booking & reservations" },
        description: {
            tr: "Müşteriniz aramadan randevu alır. Berber, klinik ve diyetisyenler için.",
            en: "Customers book without calling. Built for barbers, clinics and dietitians.",
        },
    },
    {
        icon: QrCode,
        title: { tr: "Restoranlara dijital & QR menü", en: "Digital & QR menus for restaurants" },
        description: {
            tr: "Masadaki QR kodla açılan, fotoğraflı, çok dilli ve fiyatı anında güncellenen menü.",
            en: "A photo menu that opens from a table QR code, in several languages, with prices you update instantly.",
        },
    },
    {
        icon: Heart,
        title: { tr: "Düğün & nişan davetiyeleri", en: "Wedding & engagement invitations" },
        description: {
            tr: "Fotoğraf, müzik, konum ve LCV formuyla; linkle paylaşılan davetiye sitesi.",
            en: "An invitation site with photos, music, a map and an RSVP form, shared as a link.",
        },
    },
    {
        icon: ShoppingBag,
        title: { tr: "E-ticaret & online satış", en: "E-commerce & online sales" },
        description: {
            tr: "Ürün kataloğu, sepet, online ödeme ve sipariş takibi.",
            en: "Product catalogue, cart, online payment and order tracking.",
        },
    },
    {
        icon: ShieldCheck,
        title: { tr: "Güvenlik, bakım & destek", en: "Security, upkeep & support" },
        description: {
            tr: "SSL, yedekleme ve güncellemeler; yayından sonra da destek. Siber güvenlik benim alanım.",
            en: "SSL, backups and updates, with support after launch. Cyber security is my field.",
        },
    },
];

/** Who it's for. Not exhaustive — the point is "any trade". */
export const sectors: Sector[] = [
    { icon: Scale, label: { tr: "Hukuk büroları", en: "Law firms" } },
    { icon: Smile, label: { tr: "Diş hekimleri", en: "Dentists" } },
    { icon: Salad, label: { tr: "Diyetisyenler", en: "Dietitians" } },
    { icon: Scissors, label: { tr: "Berber & kuaförler", en: "Barbers & salons" } },
    { icon: UtensilsCrossed, label: { tr: "Restoran & kafeler", en: "Restaurants & cafés" } },
    { icon: Stethoscope, label: { tr: "Klinik & doktorlar", en: "Clinics & doctors" } },
    { icon: Building2, label: { tr: "Emlak & inşaat", en: "Real estate & construction" } },
    { icon: Brain, label: { tr: "Psikolog & danışmanlar", en: "Therapists & consultants" } },
    { icon: Dumbbell, label: { tr: "Spor salonları", en: "Gyms & trainers" } },
    { icon: Sparkles, label: { tr: "Güzellik merkezleri", en: "Beauty centres" } },
    { icon: Hotel, label: { tr: "Otel & pansiyonlar", en: "Hotels & guesthouses" } },
    { icon: Camera, label: { tr: "Fotoğrafçılar", en: "Photographers" } },
    { icon: Calculator, label: { tr: "Mali müşavirler", en: "Accountants" } },
    { icon: Car, label: { tr: "Oto galeri & servis", en: "Car dealers & garages" } },
    { icon: GraduationCap, label: { tr: "Kurs & eğitim", en: "Courses & tutoring" } },
    { icon: PawPrint, label: { tr: "Veteriner klinikleri", en: "Vet clinics" } },
];

export const processSteps: ProcessStep[] = [
    {
        title: { tr: "Görüşme", en: "Call" },
        description: {
            tr: "Telefonda işinizi ve ihtiyaçlarınızı konuşuruz, size özel teklif hazırlarım.",
            en: "We talk on the phone about your business, then I send a tailored quote.",
        },
    },
    {
        title: { tr: "Tasarım", en: "Design" },
        description: {
            tr: "Tasarımı markanıza göre birlikte şekillendiririz; onayınız olmadan ilerlemem.",
            en: "We shape the design around your brand; nothing moves on without your approval.",
        },
    },
    {
        title: { tr: "Geliştirme", en: "Build" },
        description: {
            tr: "Siteyi kodlar, içeriklerinizi yerleştiririm.",
            en: "I build the site and put your content in place.",
        },
    },
    {
        title: { tr: "Yayın", en: "Launch" },
        description: {
            tr: "Alan adı, Google kaydı ve SEO ayarlarıyla yayına alırım; sonrasında da destek veririm.",
            en: "Domain, Google indexing and SEO set up at launch, with support afterwards.",
        },
    },
];
