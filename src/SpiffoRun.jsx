import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabase';
import './SpiffoRun.css';

const PLAYER_KEY = 'spiffo_run_player_id';

export default function SpiffoRun() {
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const frameRef = useRef(0);
  const gameRef = useRef({ running: false, over: false, dying: false, deathDone: false, deathY: 0, deathVelocity: -8, deathElapsed: 0, score: 0, speed: 5, playerY: 0, velocity: 0, crouching: false, obstacles: [], lastSpawn: 0, lastTime: 0, lastUiScore: 0, animationTick: 0, raf: 0 });
  const [player, setPlayer] = useState(null);
  const [nicknameInput, setNicknameInput] = useState('');
  const [needsName, setNeedsName] = useState(false);
  const [loadingPlayer, setLoadingPlayer] = useState(true);
  const [gameState, setGameState] = useState('ready');
  const [score, setScore] = useState(0);
  const [leaderboard, setLeaderboard] = useState([]);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState('');

  const loadLeaderboard = useCallback(async () => {
    const { data, error: loadError } = await supabase.from('spiffo_scores').select('nickname, best_score').order('best_score', { ascending: false }).order('updated_at', { ascending: true }).limit(10);
    if (!loadError && data) setLeaderboard(data);
  }, []);

  useEffect(() => {
    let alive = true;
    const init = async () => {
      const id = localStorage.getItem(PLAYER_KEY);
      if (id) {
        const { data } = await supabase.from('spiffo_players').select('player_uuid,nickname').eq('player_uuid', id).maybeSingle();
        if (alive && data) setPlayer(data);
        else if (alive) setNeedsName(true);
      } else if (alive) setNeedsName(true);
      if (alive) setLoadingPlayer(false);
    };
    init(); loadLeaderboard();
    return () => { alive = false; if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; } };
  }, [loadLeaderboard]);

  useEffect(() => { if (audioRef.current) audioRef.current.volume = 0.3; }, []);

  const registerPlayer = async (event) => {
    event.preventDefault(); setError(''); setLoadingPlayer(true);
    const uuid = localStorage.getItem(PLAYER_KEY) || crypto.randomUUID();
    const chosen = nicknameInput.trim().slice(0, 20);
    const { data: existing } = await supabase.from('spiffo_players').select('player_uuid,nickname').eq('player_uuid', uuid).maybeSingle();
    if (existing) { setPlayer(existing); localStorage.setItem(PLAYER_KEY, uuid); setNeedsName(false); setLoadingPlayer(false); return; }
    const { data: created, error: createError } = await supabase.from('spiffo_players').insert({ player_uuid: uuid, nickname: 'Игрок' }).select('id,player_uuid,nickname').single();
    if (createError || !created) { setError(`Не удалось создать профиль: ${createError?.message || 'ошибка базы данных'}`); setLoadingPlayer(false); return; }
    const finalName = chosen || `Игрок ${created.id}`;
    const { data: updated, error: updateError } = await supabase.from('spiffo_players').update({ nickname: finalName }).eq('player_uuid', uuid).select('player_uuid,nickname').single();
    if (updateError || !updated) { setError(`Не удалось сохранить имя: ${updateError?.message || 'ошибка базы данных'}`); setLoadingPlayer(false); return; }
    localStorage.setItem(PLAYER_KEY, uuid); setPlayer(updated); setNeedsName(false); setLoadingPlayer(false);
  };

  const jump = useCallback(() => {
    const g = gameRef.current;
    if (!g.running || g.dying || g.crouching) return;
    if (audioRef.current && audioRef.current.paused && !audioRef.current.muted) audioRef.current.play().catch(() => {});
    if (g.playerY >= 0) g.velocity = -12.5;
  }, []);

  const setCrouch = useCallback((value) => { gameRef.current.crouching = value; }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      if ((event.code === 'Space' || event.code === 'ArrowUp') && gameRef.current.running) { event.preventDefault(); jump(); }
      if (event.code === 'ArrowDown' && gameRef.current.running) { event.preventDefault(); setCrouch(true); }
    };
    const onKeyUp = (event) => { if (event.code === 'ArrowDown') setCrouch(false); };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); };
  }, [jump, setCrouch]);

  const saveScore = useCallback(async (finalScore) => {
    if (!player) return;
    const { data: previous } = await supabase.from('spiffo_scores').select('best_score').eq('player_uuid', player.player_uuid).maybeSingle();
    const best = Math.max(finalScore, previous?.best_score || 0);
    const { error: saveError } = await supabase.from('spiffo_scores').upsert({ player_uuid: player.player_uuid, nickname: player.nickname, best_score: best, updated_at: new Date().toISOString() }, { onConflict: 'player_uuid' });
    if (saveError) setError(`Результат не удалось сохранить: ${saveError.message}`);
    await loadLeaderboard();
  }, [player, loadLeaderboard]);

  const finish = useCallback(() => {
    const g = gameRef.current;
    if (!g.running || g.dying || g.over) return;
    g.running = false; g.dying = true; g.deathDone = false; g.deathElapsed = 0;
    g.deathY = 166 - 74; g.deathVelocity = -8.5; g.crouching = false;
    setGameState('dying'); setScore(Math.floor(g.score));
    if (audioRef.current) audioRef.current.pause();
    saveScore(Math.floor(g.score));
  }, [saveScore]);

  const startGame = async () => {
    if (!player) return;
    const audio = audioRef.current;
    if (audio && !muted) { audio.currentTime = 0; audio.volume = 0.3; audio.play().catch(() => {}); }
    const g = gameRef.current;
    Object.assign(g, { running: true, over: false, dying: false, deathDone: false, deathElapsed: 0, score: 0, speed: 5, playerY: 0, velocity: 0, crouching: false, obstacles: [], lastSpawn: 0, lastTime: 0, lastUiScore: 0, animationTick: 0 });
    setScore(0); setError(''); setGameState('playing');
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const W = canvas.width, H = canvas.height, ground = 166;
    const sprites = [1, 2, 3, 4, 5].map((number) => { const image = new Image(); image.src = `/images/mascot/spiffo${number}.png`; return image; });
    const draw = (timestamp) => {
      const g = gameRef.current;
      const dt = g.lastTime ? Math.min((timestamp - g.lastTime) / 16.67, 2) : 1;
      g.lastTime = timestamp;
      ctx.clearRect(0, 0, W, H);
      const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#d7e0c7'); sky.addColorStop(1, '#f0e8d0'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#b7c2a0';
      for (let i = 0; i < 8; i++) { const x = (i * 110 - (g.score * 1.5) % 110); ctx.beginPath(); ctx.arc(x, 100 + (i % 3) * 12, 42, Math.PI, 0); ctx.fill(); }
      ctx.fillStyle = '#657a50'; ctx.fillRect(0, ground, W, H - ground); ctx.fillStyle = '#3e5138'; ctx.fillRect(0, ground, W, 4);
      ctx.strokeStyle = '#a4a17b'; ctx.lineWidth = 2;
      for (let x = -((g.score * 4) % 36); x < W; x += 36) { ctx.beginPath(); ctx.moveTo(x, ground + 18); ctx.lineTo(x + 13, ground + 18); ctx.stroke(); }

      if (g.running) {
        g.score += 0.12 * dt; g.speed = Math.min(12, 5 + g.score / 180);
        if (Math.floor(g.score) !== g.lastUiScore) { g.lastUiScore = Math.floor(g.score); setScore(g.lastUiScore); }
        if (!g.crouching) { g.playerY += g.velocity * dt; g.velocity += 0.72 * dt; if (g.playerY > 0) { g.playerY = 0; g.velocity = 0; } }
        else if (g.playerY < 0) { g.playerY = Math.min(0, g.playerY + 1.8 * dt); g.velocity = 0; }
        g.lastSpawn += dt;
        if (g.lastSpawn > Math.max(43, 92 - g.score / 12)) { g.lastSpawn = 0; const bird = Math.random() < 0.35; g.obstacles.push({ x: W + 10, type: bird ? 'bird' : 'bush', y: bird ? 105 : ground - 28, passed: false }); }
        g.obstacles.forEach((o) => { o.x -= g.speed * dt; });
        g.obstacles = g.obstacles.filter((o) => o.x > -55);
      }

      g.obstacles.forEach((o) => {
        if (o.type === 'bush') {
          ctx.fillStyle = '#29472e'; ctx.fillRect(o.x + 5, o.y + 13, 30, 15); ctx.fillRect(o.x, o.y + 20, 42, 8);
          ctx.fillStyle = '#41633b'; ctx.fillRect(o.x + 8, o.y + 5, 13, 17); ctx.fillRect(o.x + 22, o.y, 13, 20);
        } else {
          ctx.fillStyle = '#343b36'; ctx.fillRect(o.x + 5, o.y + 7, 27, 8); ctx.fillRect(o.x + 17, o.y, 12, 9);
          ctx.fillStyle = '#8d4e3a'; ctx.fillRect(o.x + 30, o.y + 8, 10, 4); ctx.fillStyle = '#343b36'; ctx.fillRect(o.x, o.y + 2, 9, 8);
        }
        if (g.running) {
          const px = 79, playerTop = ground - (g.crouching ? 43 : 62) + g.playerY;
          const playerBottom = playerTop + (g.crouching ? 37 : 57);
          const hitBush = o.type === 'bush' && px + 48 > o.x + 4 && px + 9 < o.x + 38 && playerBottom > o.y + 3;
          const hitBird = o.type === 'bird' && px + 48 > o.x && px + 10 < o.x + 38 && playerTop + 43 > o.y + 3 && playerTop + 8 < o.y + 18;
          if (hitBush || hitBird) finish();
        }
      });

      let spriteIndex = 0;
      let spriteY = ground - 74 + g.playerY;
      if (g.dying) {
        g.deathElapsed += dt;
        g.deathY += g.deathVelocity * dt;
        g.deathVelocity += 0.66 * dt;
        spriteY = g.deathY;
        spriteIndex = 4;
        if (spriteY > H + 8 && !g.deathDone) { g.deathDone = true; g.dying = false; g.over = true; setGameState('over'); }
      } else if (g.crouching && g.running) {
        spriteIndex = 3; spriteY = ground - 52;
      } else if (g.running && g.playerY === 0) {
        g.animationTick += dt;
        const cycle = Math.floor(g.animationTick / 6) % 4;
        spriteIndex = [0, 1, 2, 1][cycle];
      } else {
        spriteIndex = 0;
      }
      const sprite = sprites[spriteIndex];
      if (sprite?.complete && sprite.naturalWidth) ctx.drawImage(sprite, 70, spriteY, 72, 72);
      else { ctx.fillStyle = '#654c3b'; ctx.fillRect(88, spriteY + 18, 42, 34); ctx.fillStyle = '#eee0bd'; ctx.fillRect(99, spriteY + 25, 24, 16); }

      ctx.fillStyle = '#263526'; ctx.font = 'bold 15px monospace'; ctx.fillText(`СЧЁТ: ${Math.floor(g.score)}`, W - 135, 24);
      if (!g.running && !g.dying && !g.over) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#293d2f'; ctx.font = 'bold 19px Georgia'; ctx.fillText('SPIFFO RUN', W / 2 - 60, 75); ctx.font = '12px monospace'; ctx.fillText('НАЖМИТЕ «ИГРАТЬ»', W / 2 - 70, 99); }
      frameRef.current = requestAnimationFrame(draw);
    };
    frameRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frameRef.current);
  }, [finish]);

  useEffect(() => {
    const section = document.getElementById('spiffo-run');
    const pauseAudio = () => { if (document.hidden && audioRef.current) audioRef.current.pause(); };
    document.addEventListener('visibilitychange', pauseAudio);
    const observer = section && 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => { if (!entry.isIntersecting && audioRef.current) audioRef.current.pause(); }, { threshold: 0.05 }) : null;
    if (observer && section) observer.observe(section);
    return () => { document.removeEventListener('visibilitychange', pauseAudio); observer?.disconnect(); gameRef.current.running = false; if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; } };
  }, []);

  const toggleMute = () => {
    const next = !muted; setMuted(next);
    if (audioRef.current) { audioRef.current.muted = next; if (next) audioRef.current.pause(); else if (gameRef.current.running) audioRef.current.play().catch(() => {}); }
  };

  return <section className="old-panel spiffo-run-section" id="spiffo-run">
    <div className="run-section-heading"><div><h2>Развлечения: Spiffo Run</h2><p className="panel-lead">Помогите Спиффо пробежать через лес. Перепрыгивайте кусты и приседайте перед птицами!</p></div><span>АРКАДА · 1993</span></div>
    <div className="run-layout">
      <div className="run-game">
        <div className="run-game-top"><strong>SPIFFO RUN.EXE</strong><span>СЧЁТ: {score}</span></div>
        <canvas ref={canvasRef} width="560" height="210" aria-label="Игра Spiffo Run" />
        <div className="run-controls">
          {gameState === 'playing' ? <><button className="old-button run-jump" onPointerDown={(e) => { e.preventDefault(); jump(); }}>ПРЫЖОК ↑</button><button className="old-button run-slide" onPointerDown={(e) => { e.preventDefault(); setCrouch(true); }} onPointerUp={() => setCrouch(false)} onPointerLeave={() => setCrouch(false)} onPointerCancel={() => setCrouch(false)}>СКОЛЬЖЕНИЕ ↓</button></> : <button className="old-button" disabled={!player || loadingPlayer || gameState === 'dying'} onClick={startGame}>{gameState === 'over' ? 'ИГРАТЬ СНОВА' : gameState === 'dying' ? 'ЗАБЕГ ОКОНЧЕН...' : 'ИГРАТЬ'}</button>}
          <button className="run-sound" onClick={toggleMute}>{muted ? 'ЗВУК ВЫКЛ.' : 'ЗВУК ВКЛ.'}</button>
          <small>{player ? `ИГРОК: ${player.nickname}` : 'ПРОФИЛЬ НЕ СОЗДАН'} · ПРОБЕЛ / ↑ · ↓</small>
        </div>
        {gameState === 'over' && <p className="run-game-over">ЗАБЕГ ОКОНЧЕН · РЕЗУЛЬТАТ: {score}</p>}
        {error && <p className="run-error">{error}</p>}
      </div>
      <aside className="run-leaderboard"><div className="run-board-title"><strong>ТАБЛИЦА РЕКОРДОВ</strong><span>ТОП-10</span></div><ol>{leaderboard.map((row, i) => <li key={`${row.nickname}-${i}`}><span className="run-rank">{String(i + 1).padStart(2, '0')}</span><strong>{row.nickname}</strong><b>{row.best_score}</b></li>)}</ol>{!leaderboard.length && <p>Пока нет результатов. Станьте первым!</p>}<button onClick={loadLeaderboard}>ОБНОВИТЬ СПИСОК</button></aside>
    </div>
    {needsName && <div className="run-name-overlay"><form onSubmit={registerPlayer}><img src="/images/mascot/spiffo-head.png" alt="Спиффо"/><h3>Добро пожаловать в Spiffo Run!</h3><p>Введите имя для таблицы рекордов. Если оставить поле пустым, система назначит номер автоматически.</p><label>ИМЯ ИГРОКА<input value={nicknameInput} onChange={(e) => setNicknameInput(e.target.value)} maxLength={20} placeholder="Например, Лесной рейнджер"/></label>{error && <p className="run-error">{error}</p>}<button disabled={loadingPlayer}>{loadingPlayer ? 'СОЗДАНИЕ ПРОФИЛЯ...' : 'ПРОДОЛЖИТЬ'}</button></form></div>}
    {loadingPlayer && !needsName && <div className="run-loading">ЗАГРУЗКА ПРОФИЛЯ...</div>}
    <audio ref={audioRef} src="/audio/spiffo.mp3" loop preload="none" />
  </section>;
}
