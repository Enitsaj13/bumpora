import { Heart, Sprout } from "lucide-react";

export function SproutArt({ pair = false }: { pair?: boolean }) {
  return (
    <div
      className={`sprout-art${pair ? " sprout-pair" : ""}`}
      aria-hidden="true"
    >
      <img src="/art/sprout.webp" alt="" width={720} height={1001} />
      {pair && (
        <>
          <img src="/art/sprout.webp" alt="" width={720} height={1001} />
          <Heart className="sprout-pair-heart" size={28} />
        </>
      )}
    </div>
  );
}

export function Welcome({
  onSetup,
  onPreview,
}: {
  onSetup: () => void;
  onPreview: () => void;
}) {
  return (
    <main className="welcome" id="main" tabIndex={-1}>
      <div className="welcome-hero">
        <div className="welcome-copy">
          <div className="welcome-brand">
            <Sprout size={23} /> Bumpora
          </div>
          <h1>
            Pregnancy,
            <br /> together.
          </h1>
          <p>
            Watch your little one grow, week by week. Keep track of your care
            and save the moments you want to remember.
          </p>
        </div>
        <SproutArt />
      </div>
      <div className="welcome-actions">
        <button className="button" onClick={onSetup}>
          Set up my pregnancy
        </button>
        <button className="button secondary" onClick={onPreview}>
          Explore preview
        </button>
      </div>
    </main>
  );
}
