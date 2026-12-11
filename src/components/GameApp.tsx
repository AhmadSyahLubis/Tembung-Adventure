"use client";

import { useEffect, useRef, useState } from "react";
import { ComboGuide } from "./ComboGuide";
import { GameCanvas } from "./GameCanvas";
import { StoryView } from "./StoryView";
import { bossSkills } from "@/game/abilities";
import { GameAudio, type LobbyPlayback } from "@/game/audio";
import type { FighterId } from "@/game/combat";
import type { BrawlState } from "@/game/brawl";
import { bosses, endings, fighterOrder, fighters, gameCredits, stages } from "@/game/data";
import { availableDifficulties, difficulties, type Difficulty } from "@/game/difficulty";
import { comboOrder, meleeCombos } from "@/game/meleeCombo";
import { getStoryScene, type StoryBeat } from "@/game/story";

type Screen = "home" | "select" | "map" | "story" | "fight" | "result" | "ending" | "settings";
const initialProgress: Record<FighterId, number> = { raka: 0, nala: 0, bima: 0, sari: 0, fatih: 0 };
const touchPortraitQuery = "(orientation: portrait) and (pointer: coarse) and (max-width: 767px)";

export function GameApp() {
  const [screen, setScreen] = useState<Screen>("home");
  const [player, setPlayer] = useState<FighterId>("raka");
  const [stageIndex, setStageIndex] = useState(0);
  const [progress, setProgress] = useState(initialProgress);
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [snapshot, setSnapshot] = useState<BrawlState | null>(null);
  const [won, setWon] = useState(false);
  const [paused, setPaused] = useState(false);
  const [needsLandscape, setNeedsLandscape] = useState(false);
  const [muted, setMuted] = useState(false);
  const [lobbyPlayback, setLobbyPlayback] = useState<LobbyPlayback>("idle");
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const [viewportFullscreen, setViewportFullscreen] = useState(false);
  const fullscreen = nativeFullscreen || viewportFullscreen;
  const [fightKey, setFightKey] = useState(0);
  const [storyBeat, setStoryBeat] = useState<"arrival" | "boss-defeat">("arrival");
  const [storyLine, setStoryLine] = useState(0);
  const [dialogueLine, setDialogueLine] = useState(0);
  const [dialogueOpen, setDialogueOpen] = useState(false);
  const [continueToken, setContinueToken] = useState(0);
  const dialogueWave = useRef(0);
  const audio = useRef<GameAudio | null>(null);
  const screenRoot = useRef<HTMLElement | null>(null);
  const landscapePrompt = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const saved = { ...initialProgress };
    for (const id of fighterOrder) saved[id] = Math.max(0, Math.min(stages.length, Number(localStorage.getItem(`gema-progress-${id}`)) || 0));
    setProgress(saved);
    const savedDifficulty = localStorage.getItem("tembung-difficulty");
    const options = availableDifficulties(Math.max(...Object.values(saved)), stages.length);
    setDifficulty(options.find((level) => level === savedDifficulty) ?? "normal");
    const audioMuted = localStorage.getItem("gema-muted") === "1";
    setMuted(audioMuted);
    const gameAudio = new GameAudio(setLobbyPlayback);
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
    const inLobby = screen === "home" || screen === "select" || screen === "map" || screen === "settings";
    const subdued = needsLandscape || (playingStage && (screen !== "fight" || paused || dialogueOpen));
    audio.current?.setScene(playingStage ? stageIndex : null, subdued, inLobby);
  }, [screen, stageIndex, paused, dialogueOpen, needsLandscape]);

  useEffect(() => {
    const dialog = landscapePrompt.current;
    if (!dialog) return;
    const portrait = window.matchMedia(touchPortraitQuery);
    const syncOrientation = () => {
      setNeedsLandscape(portrait.matches);
      if (portrait.matches && !dialog.open) dialog.showModal();
      if (!portrait.matches && dialog.open) dialog.close();
    };
    syncOrientation();
    portrait.addEventListener("change", syncOrientation);
    return () => {
      portrait.removeEventListener("change", syncOrientation);
      if (dialog.open) dialog.close();
    };
  }, []);

  useEffect(() => {
    const syncFullscreen = () => setNativeFullscreen(document.fullscreenElement === screenRoot.current && screenRoot.current !== null);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code !== "Escape" || needsLandscape) return;
      if (viewportFullscreen) setViewportFullscreen(false);
      else if (screen === "fight" && !nativeFullscreen && !dialogueOpen) setPaused((value) => !value);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, dialogueOpen, needsLandscape, nativeFullscreen, viewportFullscreen]);

  const setSoundMuted = (silent: boolean) => {
    setMuted(silent);
    localStorage.setItem("gema-muted", silent ? "1" : "0");
    audio.current?.setMuted(silent);
  };
  const toggleSound = () => {
    setSoundMuted(!muted);
    if (muted) audio.current?.start();
  };
  const lobbySoundLabel = lobbyPlayback === "playing" ? "Matikan suara"
    : lobbyPlayback === "loading" ? "Memuat lagu…"
    : lobbyPlayback === "unavailable" ? "Coba putar lagi" : "Putar lagu";
  const toggleLobbySound = () => {
    if (lobbyPlayback === "playing") {
      setSoundMuted(true);
      return;
    }
    setSoundMuted(false);
    audio.current?.playLobby();
  };
  const toggleFullscreen = async () => {
    const root = screenRoot.current;
    if (!root) return;
    if (document.fullscreenElement === root) {
      await document.exitFullscreen();
      return;
    }
    if (viewportFullscreen) {
      setViewportFullscreen(false);
      return;
    }
    if (document.fullscreenEnabled) {
      await root.requestFullscreen().catch(() => setViewportFullscreen(true));
      return;
    }
    setViewportFullscreen(true);
  };
  const leaveStage = (destination: "home" | "map") => {
    setPaused(false);
    setViewportFullscreen(false);
    if (document.fullscreenElement === screenRoot.current && screenRoot.current) {
      void document.exitFullscreen().catch(() => {});
    }
    setScreen(destination);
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
    if (!won) { leaveStage("map"); return; }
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
  const difficultyOptions = availableDifficulties(Math.max(...Object.values(progress)), stages.length);
  const boss = bosses[stageIndex];
  const alive = snapshot?.enemies.filter((enemy) => enemy.hp > 0).length ?? 0;
  const activeBoss = snapshot?.enemies.find((enemy) => enemy.kind === "boss");
  const bossCharge = activeBoss?.cast && activeBoss.hp > 0
    ? Math.min(100, (activeBoss.cast.duration - activeBoss.actionTime) / activeBoss.cast.windup * 100)
    : 0;
  const bossStatus = activeBoss?.hp === 0 ? "Tumbang" : activeBoss?.cast
    ? bossSkills[stageIndex][activeBoss.cast.move].name
    : activeBoss?.action === "guard" ? "Menangkis" : "Tiga skill dan satu ultimate";

  return <main ref={screenRoot} className="app-frame" data-fullscreen={fullscreen}>
    <dialog ref={landscapePrompt} className="landscape-prompt" aria-labelledby="landscape-title" aria-describedby="landscape-description" onCancel={(event) => event.preventDefault()}>
      <div className="landscape-symbol" aria-hidden="true"><span /><span /></div>
      <h2 id="landscape-title">Putar HP ke landscape</h2>
      <p id="landscape-description">Posisikan layar mendatar untuk main. Kalau layarnya tetap tegak, aktifkan rotasi otomatis di HP.</p>
    </dialog>
    {screen === "home" && <section className="home-screen">
      <img className="home-cover" src="/game/home/simpang-beo-cover.png" alt="" fetchPriority="high" />
      <header className="home-nav">
        <span className="home-stamp" aria-hidden="true">TA</span>
        <div className="home-actions">
          <button className="home-settings" type="button" onClick={toggleLobbySound} aria-busy={lobbyPlayback === "loading"}>{lobbySoundLabel}</button>
          <button className="home-settings" type="button" onClick={() => setScreen("settings")}><span aria-hidden="true">⚙</span> Pengaturan</button>
        </div>
      </header>
      <div className="home-copy">
        <p className="home-location">Deli Serdang</p>
        <h1>Tembung <em>Adventure</em></h1>
        <p className="home-lead">Ayo keliling Tembung dan sekitarnya. Ikuti petunjuk dari tugu beo sampai Kualanamu.</p>
        <button type="button" className="home-start" onClick={() => setScreen("select")}>Mulai Cerita <span aria-hidden="true">→</span></button>
        <p className="home-hint">Keyboard · Gamepad · Layar sentuh</p>
      </div>
    </section>}

    {screen === "select" && <section className="panel-screen select-screen"><div className="screen-head"><button type="button" className="back-button" onClick={() => setScreen("home")}>← Kembali</button><span>PILIH PAHLAWAN</span><button type="button" className="icon-button" onClick={toggleLobbySound} aria-label={lobbySoundLabel} title={lobbySoundLabel}>{lobbyPlayback === "playing" ? "♪" : "♪̸"}</button></div>
      <div className="section-intro"><p className="eyebrow">MODE CERITA</p><h2>Pilih siapa yang<br /><em>maju duluan.</em></h2><p>Lima jagoan, lima tempat. Tiap jagoan punya tiga skill, satu ultimate, dan elemen sendiri.</p></div>
      <div className="fighter-grid">{fighterOrder.map((id, index) => <button type="button" key={id} className="fighter-card" onClick={() => { setPlayer(id); setScreen("map"); }} style={{ ["--fighter-accent" as string]: fighters[id].accent }}><span className="fighter-index">0{index + 1} / {fighters[id].element}</span><img src={fighters[id].portrait} alt={`Ilustrasi ${fighters[id].name}`} /><span className="fighter-info"><strong>{fighters[id].name}</strong><small>{fighters[id].epithet}</small></span><span className="fighter-arrow">↗</span></button>)}</div>
    </section>}

    {screen === "map" && <section className="panel-screen map-screen"><div className="screen-head"><button type="button" className="back-button" onClick={() => setScreen("select")}>← Petarung</button><span>PETA CERITA</span><button type="button" className="icon-button" onClick={toggleLobbySound} aria-label={lobbySoundLabel} title={lobbySoundLabel}>{lobbyPlayback === "playing" ? "♪" : "♪̸"}</button></div>
      <div className="section-intro compact"><p className="eyebrow">{currentFighter.name} / {currentFighter.element}</p><h2>Lima tempat. <em>Lima bos.</em></h2><p>Bereskan tiga gelombang anak buah, baru bosnya muncul. Menang di sini, lanjut ke tempat berikutnya.</p></div>
      <fieldset className="difficulty-picker">
        <legend>Tingkat kesulitan</legend>
        <div className="difficulty-options">
          {difficultyOptions.map((level) => <label key={level} className="difficulty-option">
            <input type="radio" name="difficulty" value={level} checked={difficulty === level} onChange={() => {
              setDifficulty(level);
              localStorage.setItem("tembung-difficulty", level);
            }} />
            <span><strong>{difficulties[level].name}</strong><small>{difficulties[level].label}</small></span>
          </label>)}
        </div>
      </fieldset>
      <div className="stage-grid">{stages.map((stage, index) => { const unlocked = index <= progress[player]; return <button type="button" key={stage.name} className={`stage-card ${!unlocked ? "locked" : ""}`} disabled={!unlocked} onClick={() => beginStage(index)}><img src={stage.image} alt={`Latar ${stage.name}`} loading="lazy" /><span className="stage-number">0{index + 1}</span><span className="stage-status">{unlocked ? index < progress[player] ? "SELESAI · MAIN LAGI" : "TERBUKA · MULAI" : "TERKUNCI"}</span><span className="stage-name">{stage.name}</span><span className="stage-time">{bosses[index].name} · {stage.place}</span></button>; })}</div>
    </section>}

    {screen === "story" && <StoryView scene={fullScene} lineIndex={storyLine} onNext={advanceStory} onSkip={closeStory} />}

    {screen === "fight" && <section className="fight-screen" data-fullscreen={fullscreen}>
      <img className="fight-backdrop" src={currentStage.image} alt="" />
      <div className="fight-board">
        <GameCanvas key={fightKey} player={player} stageIndex={stageIndex} difficulty={difficulty} paused={paused || needsLandscape} continueToken={continueToken} hero={snapshot?.hero} controlsLocked={paused || dialogueOpen || needsLandscape} onSnapshot={onGameSnapshot} onEvent={(event, fighter) => audio.current?.play(event, fighter)} onFinish={finishFight} />
        <header className="fight-topline">
          <button type="button" className="back-button" onClick={() => leaveStage("map")}>← Peta</button>
          <span className="fight-location">{currentStage.name}</span>
          <div className="fight-actions">
            <button type="button" className="arena-fullscreen" onClick={toggleFullscreen} aria-label={fullscreen ? "Keluar layar penuh" : "Layar penuh"} aria-pressed={fullscreen}><span aria-hidden="true">⛶</span><span>{fullscreen ? "Perkecil" : "Layar penuh"}</span></button>
            <button type="button" className="icon-button" onClick={toggleSound} aria-label="Suara">{muted ? "♪̸" : "♪"}</button>
            <button type="button" className="icon-button" disabled={dialogueOpen} onClick={() => setPaused((value) => !value)} aria-label={paused ? "Lanjut permainan" : "Jeda permainan"}>Ⅱ</button>
          </div>
        </header>
        {snapshot && <div className="fight-hud"><div className="hud-side"><div className="hud-name"><strong>{currentFighter.name}</strong><span>{currentFighter.element}</span></div><div className="hp-track"><span style={{ width: `${snapshot.hero.hp / snapshot.hero.maxHp * 100}%` }} /></div><ComboGuide state={snapshot} /></div>
          <div className="hud-center"><span>GELOMBANG {snapshot.wave} / 4</span><strong>{alive}</strong><span>MUSUH TERSISA</span></div><div className="hud-side right"><div className="hud-name"><strong>{snapshot.wave === 4 ? boss.name : "GEROMBOLAN"}</strong><span>{snapshot.wave === 4 ? boss.element : "Preman & bocil usil"}</span></div><div className="hp-track"><span style={{ width: `${activeBoss ? activeBoss.hp / activeBoss.maxHp * 100 : Math.max(0, alive / snapshot.enemies.length * 100)}%` }} /></div><div className="meter-track"><span style={{ width: `${snapshot.wave === 4 ? bossCharge : snapshot.wave / 4 * 100}%` }} /></div><small>{snapshot.wave === 4 ? bossStatus : "Bocil usil kabur setelah tertangkap"}</small></div></div>}
        {paused && <div className="pause-overlay"><p className="eyebrow">JEDA</p><h2>Tarik napas.</h2><button type="button" className="primary-button" onClick={() => setPaused(false)}>Lanjut <span>→</span></button><button type="button" className="secondary-button" onClick={() => leaveStage("map")}>Keluar arena</button></div>}
        {dialogueOpen && snapshot?.phase === "dialogue" && <StoryView scene={waveScene} lineIndex={dialogueLine} onNext={advanceWaveDialogue} onSkip={() => { setDialogueOpen(false); setContinueToken((token) => token + 1); }} overlay />}
        <div className="fight-bottom">A/D jalan · W lompat · J pukul · K tendang · L tahan</div>
      </div>
    </section>}

    {screen === "result" && <section className="result-screen" style={{ backgroundImage: `linear-gradient(90deg, #11151bf5, #11151ba8), url('${currentStage.image}')` }}><div className="result-copy"><p className="eyebrow">STAGE 0{stageIndex + 1} / {currentStage.name}</p><h2>{won ? "AMAN, LANJUT!" : "COBA LAGI."}</h2><p>{won ? `${boss.name} sudah kalah. ${stageIndex === stages.length - 1 ? "Kualanamu tenang lagi." : currentFighter.name + " bisa lanjut ke tempat berikutnya."}` : `Anak buah ${boss.name} masih ramai. Coba lagi, lalu hadapi jurus ${boss.move}.`}</p><div className="result-actions"><button type="button" className="primary-button" onClick={nextFromResult}>{won ? stageIndex === 4 ? "Lihat Ending" : "Tempat Berikutnya" : "Peta Cerita"}<span>→</span></button><button type="button" className="secondary-button" onClick={() => beginFight(stageIndex)}>Ulangi Stage</button><button type="button" className="text-button" onClick={() => leaveStage("home")}>Menu utama</button></div></div><img className="result-portrait" src={won ? currentFighter.portrait : boss.image} alt={won ? currentFighter.name : boss.name} /></section>}

    {screen === "ending" && <section className="ending-screen" style={{ backgroundImage: `linear-gradient(#10151bc9, #10151bf4), url('/game/stages/kualanamu.png')` }}><p className="eyebrow">LIMA TITIK / TAMAT</p><h2>Gema <em>mereda.</em></h2><p>{endings[player]}</p><div className="ending-credits"><span>KREDIT GAME</span><h3>{gameCredits.name}</h3><p>{gameCredits.role}</p><nav aria-label="Profil pembuat game">{gameCredits.links.map((link) => <a key={link.label} href={link.href} target={link.href.startsWith("mailto:") ? undefined : "_blank"} rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}><strong>{link.label}</strong><small>{link.detail}</small></a>)}</nav></div><button type="button" className="primary-button" onClick={() => leaveStage("home")}>Kembali ke Menu <span>→</span></button></section>}
    {screen === "settings" && <section className="panel-screen settings-screen"><div className="screen-head"><button type="button" className="back-button" onClick={() => setScreen("home")}>← Kembali</button><span>PENGATURAN</span><span /></div><div className="section-intro"><p className="eyebrow">KONTROL & AUDIO</p><h2>Siap <em>bertarung.</em></h2></div><div className="settings-grid"><div><h3>Suara</h3><button type="button" className="setting-row" onClick={toggleSound}><span>Musik dan SFX</span><strong>{muted ? "MATI" : "NYALA"}</strong></button><p>Musik tiap stage dan efek pukulan, tendangan, skill, serta bos dibuat secara prosedural.</p></div><div><h3>Kontrol</h3><p>WASD bergerak · J pukul · K tendang · L tahan · U skill 1 · I skill 2 · P skill 3 · O ultimate · Esc jeda.</p><h3>Kombo</h3><ul>{comboOrder.map((id) => <li key={id}><kbd>{meleeCombos[id].keys}</kbd> · {meleeCombos[id].name}</li>)}</ul><p>Pakai urutan pukul dan tendang yang sama di gamepad atau layar sentuh.</p></div></div></section>}
  </main>;
}
