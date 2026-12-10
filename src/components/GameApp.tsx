"use client";

import { useEffect, useRef, useState } from "react";
import { GameCanvas } from "./GameCanvas";
import { StoryView } from "./StoryView";
import { abilityIds, bossSkills } from "@/game/abilities";
import { GameAudio } from "@/game/audio";
import type { FighterId } from "@/game/combat";
import type { BrawlState } from "@/game/brawl";
import { bosses, endings, fighterOrder, fighters, gameCredits, stages } from "@/game/data";
import { getStoryScene, type StoryBeat } from "@/game/story";

type Screen = "home" | "select" | "map" | "story" | "fight" | "result" | "ending" | "settings";

export function GameApp() {
  const [screen, setScreen] = useState<Screen>("home");
  const [player, setPlayer] = useState<FighterId>("raka");
  const [stageIndex, setStageIndex] = useState(0);
  const [progress, setProgress] = useState<Record<FighterId, number>>({ raka: 0, nala: 0, bima: 0, sari: 0 });
  const [snapshot, setSnapshot] = useState<BrawlState | null>(null);
  const [won, setWon] = useState(false);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [fightKey, setFightKey] = useState(0);
  const [storyBeat, setStoryBeat] = useState<"arrival" | "boss-defeat">("arrival");
  const [storyLine, setStoryLine] = useState(0);
  const [dialogueLine, setDialogueLine] = useState(0);
  const [dialogueOpen, setDialogueOpen] = useState(false);
  const [continueToken, setContinueToken] = useState(0);
  const dialogueWave = useRef(0);
  const audio = useRef<GameAudio | null>(null);

  useEffect(() => {
    const saved: Record<FighterId, number> = { raka: 0, nala: 0, bima: 0, sari: 0 };
    for (const id of fighterOrder) saved[id] = Math.max(0, Math.min(stages.length, Number(localStorage.getItem(`gema-progress-${id}`)) || 0));
    setProgress(saved);
    const audioMuted = localStorage.getItem("gema-muted") === "1";
    setMuted(audioMuted);
    const gameAudio = new GameAudio();
    audio.current = gameAudio;
    gameAudio.setMuted(audioMuted);
    const startAudio = () => gameAudio.start();
    window.addEventListener("pointerup", startAudio);
    window.addEventListener("keydown", startAudio);
    return () => {
      window.removeEventListener("pointerup", startAudio);
      window.removeEventListener("keydown", startAudio);
      gameAudio.stop();
      audio.current = null;
    };
  }, []);

  useEffect(() => {
    const playingStage = screen === "story" || screen === "fight" || screen === "result";
    audio.current?.setScene(playingStage ? stageIndex : null, playingStage && (screen !== "fight" || paused || dialogueOpen));
  }, [screen, stageIndex, paused, dialogueOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.code === "Escape" && screen === "fight" && !dialogueOpen) setPaused((value) => !value); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, dialogueOpen]);

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    localStorage.setItem("gema-muted", next ? "1" : "0");
    audio.current?.setMuted(next);
    if (!next) audio.current?.start();
  };
  const beginFight = (index: number) => {
    dialogueWave.current = 0;
    setStageIndex(index); setSnapshot(null); setWon(false); setPaused(false); setDialogueOpen(false); setContinueToken(0); setFightKey((key) => key + 1); setScreen("fight");
  };
  const beginStage = (index: number) => {
    setStageIndex(index); setStoryBeat("arrival"); setStoryLine(0); setScreen("story");
  };
  const finishFight = (victory: boolean) => {
    setWon(victory); setPaused(false);
    if (victory) {
      const next = Math.min(stages.length, stageIndex + 1);
      if (next > progress[player]) {
        setProgress({ ...progress, [player]: next });
        localStorage.setItem(`gema-progress-${player}`, String(next));
      }
    }
    if (victory) { setStoryBeat("boss-defeat"); setStoryLine(0); setScreen("story"); }
    else setScreen("result");
  };
  const nextFromResult = () => {
    if (!won) { setScreen("map"); return; }
    if (stageIndex === 4) setScreen("ending");
    else beginStage(stageIndex + 1);
  };
  const onGameSnapshot = (state: BrawlState) => {
    if (state.phase === "dialogue" && dialogueWave.current !== state.wave) {
      dialogueWave.current = state.wave;
      setDialogueLine(0);
      setDialogueOpen(true);
    }
    setSnapshot(state);
  };
  const closeStory = () => { if (storyBeat === "arrival") beginFight(stageIndex); else setScreen("result"); };
  const fullScene = getStoryScene(stageIndex, player, storyBeat);
  const waveBeat: StoryBeat = snapshot?.wave === 1 ? "after-wave-1" : snapshot?.wave === 2 ? "after-wave-2" : "boss-entrance";
  const waveScene = getStoryScene(stageIndex, player, waveBeat);
  const advanceStory = () => { if (storyLine < fullScene.lines.length - 1) setStoryLine(storyLine + 1); else closeStory(); };
  const advanceWaveDialogue = () => {
    if (dialogueLine < waveScene.lines.length - 1) setDialogueLine(dialogueLine + 1);
    else { setDialogueOpen(false); setContinueToken((token) => token + 1); }
  };
  const currentStage = stages[stageIndex];
  const currentFighter = fighters[player];
  const boss = bosses[stageIndex];
  const alive = snapshot?.enemies.filter((enemy) => enemy.hp > 0).length ?? 0;
  const activeBoss = snapshot?.enemies.find((enemy) => enemy.kind === "boss");
  const bossCharge = activeBoss?.cast && activeBoss.hp > 0
    ? Math.min(100, (activeBoss.cast.duration - activeBoss.actionTime) / activeBoss.cast.windup * 100)
    : 0;
  const bossStatus = activeBoss?.hp === 0 ? "Tumbang" : activeBoss?.cast
    ? bossSkills[stageIndex][activeBoss.cast.move].name
    : "Tiga skill dan satu ultimate";

  return <main className="app-frame">
    {screen === "home" && <section className="home-screen" style={{ backgroundImage: `linear-gradient(90deg, #12151bf0 0%, #12151bdc 43%, #12151b30 100%), url('/game/stages/simpang-beo.png')` }}>
      <header className="topbar"><span className="brand-mark">GT<span className="brand-spark">✦</span></span><span>AKSI CERITA · TEMBUNG</span><button type="button" className="icon-button" onClick={() => setScreen("settings")} aria-label="Pengaturan">⚙</button></header>
      <div className="home-copy"><p className="eyebrow">Lima tempat. Empat jagoan. Satu keributan besar.</p><h1>GEMA<br /><em>TEMBUNG</em></h1>
        <p className="home-lead">Pilih jagoanmu. Bereskan preman dan bocil usil di tiap tempat, lalu hadapi bosnya sampai ke arah Kualanamu.</p>
        <div className="home-actions"><button type="button" className="primary-button" onClick={() => setScreen("select")}>Mulai Cerita <span>→</span></button></div>
        <p className="home-hint">Keyboard · Gamepad · Sentuh lanskap</p>
      </div>
      <div className="home-fighters" aria-hidden="true"><img src={fighters.bima.portrait} alt="" className="home-fighter bima" /><img src={fighters.nala.portrait} alt="" className="home-fighter nala" /><img src={fighters.raka.portrait} alt="" className="home-fighter raka" /><img src={fighters.sari.portrait} alt="" className="home-fighter sari" /></div>
      <footer className="home-footer"><span>01 — 05 / DELI SERDANG</span><span>ORIGINAL PIXEL BRAWLER</span></footer>
    </section>}

    {screen === "select" && <section className="panel-screen select-screen"><div className="screen-head"><button type="button" className="back-button" onClick={() => setScreen("home")}>← Kembali</button><span>PILIH PAHLAWAN</span><button type="button" className="icon-button" onClick={toggleSound} aria-label="Suara">{muted ? "♪̸" : "♪"}</button></div>
      <div className="section-intro"><p className="eyebrow">MODE CERITA</p><h2>Pilih siapa yang<br /><em>maju duluan.</em></h2><p>Empat jagoan, lima tempat. Tiap jagoan punya tiga skill, satu ultimate, dan elemen sendiri.</p></div>
      <div className="fighter-grid">{fighterOrder.map((id, index) => <button type="button" key={id} className="fighter-card" onClick={() => { setPlayer(id); setScreen("map"); }} style={{ ["--fighter-accent" as string]: fighters[id].accent }}><span className="fighter-index">0{index + 1} / {fighters[id].element}</span><img src={fighters[id].portrait} alt={`Ilustrasi ${fighters[id].name}`} /><span className="fighter-info"><strong>{fighters[id].name}</strong><small>{fighters[id].epithet}</small></span><span className="fighter-arrow">↗</span></button>)}</div>
    </section>}

    {screen === "map" && <section className="panel-screen map-screen"><div className="screen-head"><button type="button" className="back-button" onClick={() => setScreen("select")}>← Petarung</button><span>PETA CERITA</span><button type="button" className="icon-button" onClick={toggleSound} aria-label="Suara">{muted ? "♪̸" : "♪"}</button></div>
      <div className="section-intro compact"><p className="eyebrow">{currentFighter.name} / {currentFighter.element}</p><h2>Lima tempat. <em>Lima bos.</em></h2><p>Bereskan tiga gelombang anak buah, baru bosnya muncul. Menang di sini, lanjut ke tempat berikutnya.</p></div>
      <div className="stage-grid">{stages.map((stage, index) => { const unlocked = index <= progress[player]; return <button type="button" key={stage.name} className={`stage-card ${!unlocked ? "locked" : ""}`} disabled={!unlocked} onClick={() => beginStage(index)}><img src={stage.image} alt={`Latar ${stage.name}`} loading="lazy" /><span className="stage-number">0{index + 1}</span><span className="stage-status">{unlocked ? index < progress[player] ? "SELESAI · MAIN LAGI" : "TERBUKA · MULAI" : "TERKUNCI"}</span><span className="stage-name">{stage.name}</span><span className="stage-time">{bosses[index].name} · {stage.place}</span></button>; })}</div>
    </section>}

    {screen === "story" && <StoryView scene={fullScene} lineIndex={storyLine} onNext={advanceStory} onSkip={closeStory} />}

    {screen === "fight" && <section className="fight-screen"><div className="fight-topline"><button type="button" className="back-button" onClick={() => { setPaused(false); setScreen("map"); }}>← Peta</button><span>0{stageIndex + 1} / {currentStage.name}</span><button type="button" className="icon-button" onClick={toggleSound} aria-label="Suara">{muted ? "♪̸" : "♪"}</button></div>
      <div className="fight-board"><GameCanvas key={fightKey} player={player} stageIndex={stageIndex} paused={paused} continueToken={continueToken} onSnapshot={onGameSnapshot} onEvent={(event, fighter) => audio.current?.play(event, fighter)} onFinish={finishFight} onPause={() => { if (!dialogueOpen) setPaused((value) => !value); }} />
        {snapshot && <div className="fight-hud"><div className="hud-side"><div className="hud-name"><strong>{currentFighter.name}</strong><span>{currentFighter.element}</span></div><div className="hp-track"><span style={{ width: `${snapshot.hero.hp / snapshot.hero.maxHp * 100}%` }} /></div><div className="meter-track"><span style={{ width: `${snapshot.hero.meter}%` }} /></div><div className="hud-abilities">{abilityIds.map((move, index) => {
            const status = move === "ultimate" ? (snapshot.hero.meter >= 100 ? "Siap" : `${snapshot.hero.meter}%`) : snapshot.hero.cooldowns[index] > 0 ? `${Math.ceil(snapshot.hero.cooldowns[index])}s` : "Siap";
            return <span key={move} title={currentFighter[move].name}><kbd>{["U", "I", "P", "O"][index]}</kbd> {currentFighter[move].name} · {status}</span>;
          })}</div></div>
          <div className="hud-center"><span>GELOMBANG {snapshot.wave} / 4</span><strong>{alive}</strong><span>MUSUH TERSISA</span></div><div className="hud-side right"><div className="hud-name"><strong>{snapshot.wave === 4 ? boss.name : "GEROMBOLAN"}</strong><span>{snapshot.wave === 4 ? boss.element : "Preman & bocil usil"}</span></div><div className="hp-track"><span style={{ width: `${activeBoss ? activeBoss.hp / activeBoss.maxHp * 100 : Math.max(0, alive / snapshot.enemies.length * 100)}%` }} /></div><div className="meter-track"><span style={{ width: `${snapshot.wave === 4 ? bossCharge : snapshot.wave / 4 * 100}%` }} /></div><small>{snapshot.wave === 4 ? bossStatus : "Bocil usil kabur setelah tertangkap"}</small></div></div>}
        {paused && <div className="pause-overlay"><p className="eyebrow">JEDA</p><h2>Tarik napas.</h2><button type="button" className="primary-button" onClick={() => setPaused(false)}>Lanjut <span>→</span></button><button type="button" className="secondary-button" onClick={() => { setPaused(false); setScreen("map"); }}>Keluar arena</button></div>}
        {dialogueOpen && snapshot?.phase === "dialogue" && <StoryView scene={waveScene} lineIndex={dialogueLine} onNext={advanceWaveDialogue} onSkip={() => { setDialogueOpen(false); setContinueToken((token) => token + 1); }} overlay />}
      </div><div className="fight-bottom"><span>WASD gerak · J pukul · K tendang · L guard · U/I/P skill · O ultimate</span><span>{currentStage.story}</span></div>
    </section>}

    {screen === "result" && <section className="result-screen" style={{ backgroundImage: `linear-gradient(90deg, #11151bf5, #11151ba8), url('${currentStage.image}')` }}><div className="result-copy"><p className="eyebrow">STAGE 0{stageIndex + 1} / {currentStage.name}</p><h2>{won ? "AMAN, LANJUT!" : "COBA LAGI."}</h2><p>{won ? `${boss.name} sudah kalah. ${stageIndex === stages.length - 1 ? "Kualanamu tenang lagi." : currentFighter.name + " bisa lanjut ke tempat berikutnya."}` : `Anak buah ${boss.name} masih ramai. Coba lagi, lalu hadapi jurus ${boss.move}.`}</p><div className="result-actions"><button type="button" className="primary-button" onClick={nextFromResult}>{won ? stageIndex === 4 ? "Lihat Ending" : "Tempat Berikutnya" : "Peta Cerita"}<span>→</span></button><button type="button" className="secondary-button" onClick={() => beginFight(stageIndex)}>Ulangi Stage</button><button type="button" className="text-button" onClick={() => setScreen("home")}>Menu utama</button></div></div><img className="result-portrait" src={won ? currentFighter.portrait : boss.image} alt={won ? currentFighter.name : boss.name} /></section>}

    {screen === "ending" && <section className="ending-screen" style={{ backgroundImage: `linear-gradient(#10151bc9, #10151bf4), url('/game/stages/kualanamu.png')` }}><p className="eyebrow">LIMA TITIK / TAMAT</p><h2>Gema <em>mereda.</em></h2><p>{endings[player]}</p><div className="ending-credits"><span>KREDIT GAME</span><h3>{gameCredits.name}</h3><p>{gameCredits.role}</p><nav aria-label="Profil pembuat game">{gameCredits.links.map((link) => <a key={link.label} href={link.href} target={link.href.startsWith("mailto:") ? undefined : "_blank"} rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}><strong>{link.label}</strong><small>{link.detail}</small></a>)}</nav></div><button type="button" className="primary-button" onClick={() => setScreen("home")}>Kembali ke Menu <span>→</span></button></section>}
    {screen === "settings" && <section className="panel-screen settings-screen"><div className="screen-head"><button type="button" className="back-button" onClick={() => setScreen("home")}>← Kembali</button><span>PENGATURAN</span><span /></div><div className="section-intro"><p className="eyebrow">KONTROL & AUDIO</p><h2>Siap <em>bertarung.</em></h2></div><div className="settings-grid"><div><h3>Suara</h3><button type="button" className="setting-row" onClick={toggleSound}><span>Musik dan SFX</span><strong>{muted ? "MATI" : "NYALA"}</strong></button><p>Musik tiap stage dan efek pukulan, tendangan, skill, serta bos dibuat secara prosedural.</p></div><div><h3>Kontrol</h3><p>WASD bergerak · J pukul · K tendang · L guard · U skill 1 · I skill 2 · P skill 3 · O ultimate · Esc jeda.</p><p>Gamepad dan kontrol sentuh juga tersedia.</p></div></div></section>}
  </main>;
}
