import { LaunchNotice } from "@/features/launch/components/LaunchNotice";
import { ResidenceDrawing } from "@/features/launch/components/ResidenceDrawing";

export default function Home() {
  return (
    <div className="sheet">
      <header className="mast flex items-center justify-between">
        <div className="brand flex items-center gap-3">
          <span className="mark" aria-hidden="true">
            ⌂
          </span>
          <span>এস এম রেসিডেন্স</span>
        </div>
        <span className="status flex items-center gap-2">
          <i aria-hidden="true" /> নির্মাণাধীন
        </span>
      </header>
      <main className="hero">
        <LaunchNotice />
        <ResidenceDrawing />
      </main>
      <footer className="footer flex items-center justify-between gap-3">
        <span>© এস এম রেসিডেন্স</span>
        <span lang="en">SM RESIDENCE BD</span>
      </footer>
    </div>
  );
}
