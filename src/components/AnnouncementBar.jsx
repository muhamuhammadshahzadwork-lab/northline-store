
import { useState, useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const announcements = [
  "COMPOSED FOR EVERYDAY. DESIGNED TO LAST.",
  "DISCOVER THE NØRTHLINE COLLECTION 001.",
  "WEAR YOUR OWN DIRECTION."
];

export default function AnnouncementBar() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((current) =>
        (current + 1) % announcements.length
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const previousAnnouncement = () => {
    setActiveIndex((current) =>
      (current - 1 + announcements.length) %
      announcements.length
    );
  };

  const nextAnnouncement = () => {
    setActiveIndex((current) =>
      (current + 1) % announcements.length
    );
  };

  return (
    <div className="announcement" aria-live="polite">
      <button
        type="button"
        onClick={previousAnnouncement}
        aria-label="Previous announcement"
      >
        <ArrowLeft size={13} />
      </button>

      <p>{announcements[activeIndex]}</p>

      <button
        type="button"
        onClick={nextAnnouncement}
        aria-label="Next announcement"
      >
        <ArrowRight size={13} />
      </button>
    </div>
  );
}
