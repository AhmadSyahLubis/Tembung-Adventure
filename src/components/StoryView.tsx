import type { StoryScene } from "@/game/story";

type Props = { scene: StoryScene; lineIndex: number; onNext: () => void; onSkip: () => void; overlay?: boolean };

export function StoryView({ scene, lineIndex, onNext, onSkip, overlay = false }: Props) {
  const index = Math.min(lineIndex, scene.lines.length - 1);
  const line = scene.lines[index];
  const hero = scene.lines.find((item) => item.role === "hero");
  const partner = scene.lines.slice(0, index + 1).reverse().find((item) => item.role !== "hero" && item.portrait);
  return <section className={`story-view ${overlay ? "story-overlay" : "story-full"}`} data-conversation={Boolean(partner)} style={{ backgroundImage: `linear-gradient(180deg, #11151beb 0%, #11151b45 45%, #11151bf0 100%), url('${scene.stageImage}')` }} aria-label={`Adegan cerita ${scene.title}`}>
    <div className="story-top"><span>{scene.kicker}</span><button type="button" onClick={onSkip}>Lewati adegan ↗</button></div>
    <div className="story-scene-title">{scene.subtitle && <span>{scene.subtitle}</span>}<h2>{scene.title}</h2></div>
    <div className="story-figures" aria-hidden="true">
      {hero?.portrait && <img src={hero.portrait} alt="" className={`story-figure story-hero ${line.role === "hero" ? "active" : ""}`} />}
      {partner?.portrait && <img src={partner.portrait} alt="" className={`story-figure story-other ${partner.defeated ? "story-boss-fallen" : ""} ${line === partner ? "active" : ""}`} data-compact={Boolean(partner.compactPortrait)} />}
    </div>
    <div className="story-dialogue"><div className="story-speaker"><span>{line.speaker}</span><span>{index + 1} / {scene.lines.length}</span></div><p aria-live="polite">{line.text}</p><div className="story-dialogue-foot"><span>{scene.lines.map((_, step) => <i key={step} className={step === index ? "current" : ""} />)}</span><button type="button" className="primary-button" onClick={onNext} autoFocus>{index === scene.lines.length - 1 ? "Lanjutkan" : "Dialog berikutnya"}<span>→</span></button></div></div>
  </section>;
}
