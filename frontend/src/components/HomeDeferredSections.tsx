import Timeline from "@/components/Timeline";
import Certificates from "@/components/Certificates";
import Blog from "@/components/Blog";
import PhotoGallery from "@/components/PhotoGallery";
import TravelGlobeSection from "@/components/TravelGlobeSection";
import Footer from "@/components/Footer";
import type {
    BlogPost,
    Certificate,
    Travel,
} from "@/lib/api";

type HomeDeferredSectionsProps = {
    initialCertificates?: Certificate[];
    initialBlogs?: BlogPost[];
    initialTravels?: Travel[];
};

export default function HomeDeferredSections({
    initialCertificates = [],
    initialBlogs = [],
    initialTravels = [],
}: HomeDeferredSectionsProps) {
    return (
        <>
            <Timeline />
            <Certificates initialCertificates={initialCertificates} />
            <Blog initialBlogs={initialBlogs} />
            <PhotoGallery />
            <TravelGlobeSection initialTravels={initialTravels} />
            <Footer />
        </>
    );
}
