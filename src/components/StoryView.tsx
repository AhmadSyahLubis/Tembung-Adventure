import type { StoryScene } from "@/game/story";

type Props = { scene: StoryScene; lineIndex: number; onNext: () => void; onSkip: () => void; overlay?: boolean };

export function StoryView({ scene, lineIndex, onNext, onSkip, overlay = false }: Props) {
  const line = scene.lines[Math.min(lineIndex, scene.lines.length - 1)];
  const hero = scene.lines.find((item) => item.role === "hero");
  const other = scene.lines.find((item) => item.role === "boss") ?? scene.lines.find((item) => item.role === "other" && item.portrait);
  return <section className={`story-view ${overlay ? "story-overlay" : "story-full"}`} data-boss-dialogue={other?.role === "boss"} style={{ backgroundImage: `linear-gradient(180deg, #11151beb 0%, #11151b45 45%, #11151bf0 100%), url('${scene.stageImage}')` }} aria-label={`Adegan cerita ${scene.title}`}>
    <div className="story-top"><span>{scene.kicker}</span><button type="button" onClick={onSkip}>Lewati adegan ↗</button></div>
    <div className="story-scene-title">{scene.subtitle && <span>{scene.subtitle}</span>}<h2>{scene.title}</h2></div>
    <div className="story-figures" aria-hidden="true">
      {hero?.portrait && <img src={hero.portrait} alt="" className={`story-figure story-hero ${line.role === "hero" ? "active" : ""}`} />}
      {other?.portrait && <img src={other.portrait} alt="" className={`story-figure story-other ${other.defeated ? "story-boss-fallen" : ""} ${line.speaker === other.speaker ? "active" : ""}`} />}
    </div>
    <div className="story-dialogue"><div className="story-speaker"><span>{line.speaker}</span><span>{lineIndex + 1} / {scene.lines.length}</span></div><p aria-live="polite">{line.text}</p><div className="story-dialogue-foot"><span>{scene.lines.map((_, index) => <i key={index} className={index === lineIndex ? "current" : ""} />)}</span><button type="button" className="primary-button" onClick={onNext} autoFocus>{lineIndex === scene.lines.length - 1 ? "Lanjutkan" : "Dialog berikutnya"}<span>→</span></button></div></div>
  </section>;
}
