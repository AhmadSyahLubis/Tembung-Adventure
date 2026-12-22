"use client";

import { useEffect, useRef, useState } from "react";
import { GameCanvas } from "./GameCanvas";
import { StoryView } from "./StoryView";
import { encounterSkill } from "@/game/abilities";
import { GameAudio, type LobbyPlayback } from "@/game/audio";
import type { FighterId } from "@/game/combat";
import { isBossKind, type BrawlState } from "@/game/brawl";
import { bosses, endings, fighterOrder, fighters, gameCredits, seasonOneStageCount, stages, storySeasons } from "@/game/data";
import { MAIN_BOSS_WAVE, MINI_BOSS_WAVE, miniBosses } from "@/game/encounters";
import { availableDifficulties, difficulties, type Difficulty } from "@/game/difficulty";
import { getStoryScene, type StoryBeat } from "@/game/story";
import { formatStageNumber, readStoryProgress, stageStatus, storyContinuation } from "@/game/storyProgress";

type Screen = "home" | "select" | "map" | "story" | "fight" | "result" | "ending" | "settings";
const initialProgress: Record<FighterId, number> = { raka: 0, nala: 0, bima: 0, sari: 0, fatih: 0 };
const stageStatusLabels = { cleared: "SELESAI · MAIN LAGI", open: "TERBUKA · MULAI", locked: "TERKUNCI" };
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
    for (const id of fighterOrder) saved[id] = readStoryProgress(localStorage.getItem(`gema-progress-${id}`));
    setProgress(saved);
    const savedDifficulty = localStorage.getItem("tembung-difficulty");
    const options = availableDifficulties(Math.max(...Object.values(saved)));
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
  const continuation = storyContinuation(stageIndex);
  const nextFromResult = () => {
    if (!won) { leaveStage("map"); return; }
    if (continuation.nextStage === null) setScreen("ending");
    else beginStage(continuation.nextStage);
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
  const waveBeat: StoryBeat = snapshot?.wave === 1 ? "after-wave-1" : snapshot?.wave === 2 ? "after-wave-2"
    : snapshot?.wave === MINI_BOSS_WAVE - 1 ? "mini-boss-entrance" : "boss-entrance";
  const waveScene = getStoryScene(stageIndex, player, waveBeat);
  const advanceStory = () => { if (storyLine < fullScene.lines.length - 1) setStoryLine(storyLine + 1); else closeStory(); };
  const advanceWaveDialogue = () => {
    if (dialogueLine < waveScene.lines.length - 1) setDialogueLine(dialogueLine + 1);
    else { setDialogueOpen(false); setContinueToken((token) => token + 1); }
  };
  const currentStage = stages[stageIndex];
  const runnerHint = currentStage.runnerName ? "Kurir kabur setelah HP-nya habis" : "Bocil usil kabur setelah tertangkap";
  const crewLabel = currentStage.runnerName ? "Penjaga & kurir" : "Preman & bocil usil";
  const currentFighter = fighters[player];
  const difficultyOptions = availableDifficulties(Math.max(...Object.values(progress)));
  const boss = bosses[stageIndex];
  const miniBoss = miniBosses[stageIndex];
  const enemies = snapshot?.enemies ?? [];
  const alive = enemies.filter((enemy) => enemy.hp > 0).length;
  const enemyHp = enemies.reduce((total, enemy) => total + enemy.hp, 0);
  const enemyMaxHp = enemies.reduce((total, enemy) => total + enemy.maxHp, 0);
  const activeBoss = enemies.find((enemy) => isBossKind(enemy.kind));
  const miniWave = snapshot?.wave === MINI_BOSS_WAVE;
  const bossCharge = activeBoss?.cast && activeBoss.hp > 0
    ? Math.min(100, (activeBoss.cast.duration - activeBoss.actionTime) / activeBoss.cast.windup * 100)
    : 0;
  const bossStatus = activeBoss?.hp === 0 ? "Tumbang" : activeBoss?.cast
    ? encounterSkill(stageIndex, miniWave ? "miniboss" : "boss", activeBoss.cast.move).name
    : activeBoss?.action === "guard" ? "Menangkis" : miniWave ? miniBoss.skill.name : "Tiga skill dan satu ultimate";
  const opponent = miniWave ? miniBoss : boss;
  const opponentPortrait = miniWave ? `/game/enemies/minibosses/${currentStage.enemyCrew}/portrait.png` : boss.image;
  const opponentSkill = miniWave ? miniBoss.skill.name : boss.move;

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
        <p className="home-lead">Ikuti petunjuk dari tugu beo sampai Kualanamu, lalu bantu warga Kopdes di Musim 2.</p>
        <button type="button" className="home-start" onClick={() => setScreen("select")}>Mulai Cerita <span aria-hidden="true">→</span></button>
        <p className="home-hint">Keyboard · Gamepad · Layar sentuh</p>
      </div>
    </section>}

    {screen === "select" && <section className="panel-screen select-screen"><div className="screen-head"><button type="button" className="back-button" onClick={() => setScreen("home")}>← Kembali</button><span>PILIH PAHLAWAN</span><button type="button" className="icon-button" onClick={toggleLobbySound} aria-label={lobbySoundLabel} title={lobbySoundLabel}>{lobbyPlayback === "playing" ? "♪" : "♪̸"}</button></div>
      <div className="section-intro"><p className="eyebrow">MODE CERITA</p><h2>Pilih siapa yang<br /><em>maju duluan.</em></h2><p>Tiap jagoan punya tiga skill, satu ultimate, dan elemen sendiri.</p></div>
      <div className="fighter-grid">{fighterOrder.map((id, index) => <button type="button" key={id} className="fighter-card" onClick={() => { setPlayer(id); setScreen("map"); }} style={{ ["--fighter-accent" as string]: fighters[id].accent }}><span className="fighter-index">0{index + 1} / {fighters[id].element}</span><img src={fighters[id].portrait} alt={`Ilustrasi ${fighters[id].name}`} /><span className="fighter-info"><strong>{fighters[id].name}</strong><small>{fighters[id].epithet}</small></span><span className="fighter-arrow">↗</span></button>)}</div>
    </section>}

    {screen === "map" && <section className="panel-screen map-screen"><div className="screen-head"><button type="button" className="back-button" onClick={() => setScreen("select")}>← Petarung</button><span>PETA CERITA</span><button type="button" className="icon-button" onClick={toggleLobbySound} aria-label={lobbySoundLabel} title={lobbySoundLabel}>{lobbyPlayback === "playing" ? "♪" : "♪̸"}</button></div>
      <div className="section-intro compact"><p className="eyebrow">{currentFighter.name} / {currentFighter.element}</p><h2>Sepuluh tempat. <em>Dua musim.</em></h2><p>Bereskan tiga gelombang anak buah, lalu kalahkan minibos dan bos utama untuk membuka tempat berikutnya.</p></div>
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
      {storySeasons.map((season) => <section className="stage-season" key={season.label} aria-labelledby={`season-${season.start}`}>
        <h3 id={`season-${season.start}`}>{season.label}</h3>
        <div className="stage-grid">{season.stages.map((stage, offset) => {
          const index = season.start + offset;
          const status = stageStatus(index, progress[player]);
          return <button type="button" key={stage.enemyCrew} className={`stage-card ${status}`} disabled={status === "locked"} onClick={() => beginStage(index)}>
            <img src={stage.image} alt="" loading="lazy" />
            <span className="stage-number">{formatStageNumber(index)}</span>
            <span className="stage-status">{stageStatusLabels[status]}</span>
            <span className="stage-card-caption">
              <span className="stage-name">{stage.name}</span>
              <span className="stage-time">{bosses[index].name} · {stage.place}</span>
            </span>
          </button>;
        })}</div>
      </section>)}
    </section>}

    {screen === "story" && <StoryView scene={fullScene} lineIndex={storyLine} onNext={advanceStory} onSkip={closeStory} />}

    {screen === "fight" && <section className="fight-screen" data-fullscreen={fullscreen}>
      <img className="fight-backdrop" src={currentStage.image} alt="" />
      <div className="fight-board" inert={dialogueOpen}>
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
        {snapshot && <div className="fight-hud"><div className="hud-side"><div className="hud-name"><strong>{currentFighter.name}</strong><span>{currentFighter.element}</span></div><div className="hp-track"><span style={{ width: `${snapshot.hero.hp / snapshot.hero.maxHp * 100}%` }} /></div></div>
          <div className="hud-center"><span>GELOMBANG {snapshot.wave} / {MAIN_BOSS_WAVE}</span><strong>{alive}</strong><span>MUSUH TERSISA</span></div>
          <div className="hud-side right">
            <div className="hud-name"><strong>{activeBoss ? activeBoss.name : "GEROMBOLAN"}</strong><span>{activeBoss ? opponent.element : crewLabel}</span></div>
            <div className="hp-track"><span style={{ width: `${enemyHp / Math.max(1, enemyMaxHp) * 100}%` }} /></div>
            <div className="meter-track"><span style={{ width: `${activeBoss ? bossCharge : snapshot.wave / MAIN_BOSS_WAVE * 100}%` }} /></div>
            <small>{activeBoss ? bossStatus : runnerHint}</small>
          </div>
        </div>}
        {paused && <div className="pause-overlay"><p className="eyebrow">JEDA</p><h2>Tarik napas.</h2><button type="button" className="primary-button" onClick={() => setPaused(false)}>Lanjut <span>→</span></button><button type="button" className="secondary-button" onClick={() => leaveStage("map")}>Keluar arena</button></div>}
        <div className="fight-bottom">A/D jalan · W lompat · J pukul · K tendang · L tahan</div>
      </div>
      {dialogueOpen && snapshot?.phase === "dialogue" && <StoryView scene={waveScene} lineIndex={dialogueLine} onNext={advanceWaveDialogue} onSkip={() => { setDialogueOpen(false); setContinueToken((token) => token + 1); }} overlay />}
    </section>}

    {screen === "result" && <section className="result-screen" style={{ backgroundImage: `linear-gradient(90deg, #11151bf5, #11151ba8), url('${currentStage.image}')` }}>
      <div className="result-copy">
        <p className="eyebrow">STAGE {formatStageNumber(stageIndex)} / {currentStage.name}</p>
        <h2>{won ? continuation.nextStage === null ? "AMAN!" : "AMAN, LANJUT!" : "COBA LAGI."}</h2>
        <p>{won
          ? `${boss.name} sudah kalah. ${continuation.nextStage === null ? "Warga bisa membawa pulang muatannya." : `${currentFighter.name} bisa lanjut ke ${stages[continuation.nextStage].name}.`}`
          : `Coba lagi dan bersiap hadapi jurus ${opponentSkill} dari ${opponent.name}.`}</p>
        <div className="result-actions">
          <button type="button" className="primary-button" onClick={nextFromResult}>{won ? continuation.label : "Peta Cerita"}<span>→</span></button>
          <button type="button" className="secondary-button" onClick={() => beginFight(stageIndex)}>Ulangi Stage</button>
          <button type="button" className="text-button" onClick={() => leaveStage("home")}>Menu utama</button>
        </div>
      </div>
      <img className="result-portrait" src={won ? currentFighter.portrait : opponentPortrait} alt={won ? currentFighter.name : opponent.name} data-season-two-boss={!won && !miniWave && stageIndex >= seasonOneStageCount || undefined} />
    </section>}

    {screen === "ending" && <section className="ending-screen" style={{ backgroundImage: `linear-gradient(#10151bc9, #10151bf4), url('${currentStage.image}')` }}><p className="eyebrow">STAGE {formatStageNumber(stageIndex)} / TAMAT</p><h2>Gema <em>mereda.</em></h2><p>{endings[player]}</p><div className="ending-credits"><span>KREDIT GAME</span><h3>{gameCredits.name}</h3><p>{gameCredits.role}</p><nav aria-label="Profil pembuat game">{gameCredits.links.map((link) => <a key={link.label} href={link.href} target={link.href.startsWith("mailto:") ? undefined : "_blank"} rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}><strong>{link.label}</strong><small>{link.detail}</small></a>)}</nav></div><button type="button" className="primary-button" onClick={() => leaveStage("home")}>Kembali ke Menu <span>→</span></button></section>}
    {screen === "settings" && <section className="panel-screen settings-screen"><div className="screen-head"><button type="button" className="back-button" onClick={() => setScreen("home")}>← Kembali</button><span>PENGATURAN</span><span /></div><div className="section-intro"><p className="eyebrow">KONTROL & AUDIO</p><h2>Siap <em>bertarung.</em></h2></div><div className="settings-grid"><div><h3>Suara</h3><button type="button" className="setting-row" onClick={toggleSound}><span>Musik dan SFX</span><strong>{muted ? "MATI" : "NYALA"}</strong></button><p>Musik dan efek suara arena sama dengan versi Flutter.</p></div><div><h3>Kontrol</h3><p>WASD bergerak · J pukul · K tendang · L tahan · U skill 1 · I skill 2 · P skill 3 · O ultimate · Esc jeda.</p></div></div></section>}
  </main>;
}
