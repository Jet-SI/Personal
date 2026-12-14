import "@/styles/home.css";
import "@/styles/weather.css";
import HomeExperience from "@/components/home-experience";
import GalleryShell from "@/components/gallery-shell";

export default function Page() {
  return (
    <GalleryShell nativeCursor>
      <main className="g-combined-page">
        <HomeExperience />
      </main>
    </GalleryShell>
  );
}
