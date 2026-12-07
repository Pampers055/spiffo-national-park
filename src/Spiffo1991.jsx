import { useEffect, useRef, useState } from 'react';
import './Spiffo1991.css';

const RAW_MAP = [
  '###############',
  '#.............#',
  '#.###.###.###.#',
  '#o#...#.#...#o#',
  '#.#.#.#.#.#.#.#',
  '#...#...#...#.#',
  '###.###.###.###',
  '#.............#',
  '###.###.###.###',
  '#.#...#...#...#',
  '#.#.#.#.#.#.#.#',
  '#o#...#.#...#o#',
  '#.###.###.###.#',
  '#.............#',
  '###############',
];
const TILE = 24;
const DIRECTIONS = [
  { x: 0, y: -1, key: 'ArrowUp', alt: 'w' },
  { x: 0, y: 1, key: 'ArrowDown', alt: 's' },
  { x: -1, y: 0, key: 'ArrowLeft', alt: 'a' },
  { x: 1, y: 0, key: 'ArrowRight', alt: 'd' },
];
const copyMap = () => RAW_MAP.map((row) => row.split(''));
const keyOf = (p) => `${p.x},${p.y}`;
const isOpen = (map, x, y) => Boolean(map[y] && map[y][x] && map[y][x] !== '#');

function distanceMap(map, target) {
  const distances = new Map([[keyOf(target), 0]]);
  const queue = [target];
  for (let i = 0; i < queue.length; i += 1) {
    const p = queue[i];
    for (const d of DIRECTIONS) {
      const next = { x: p.x + d.x, y: p.y + d.y };
      const key = keyOf(next);
      if (isOpen(map, next.x, next.y) && !distances.has(key)) {
        distances.set(key, distances.get(keyOf(p)) + 1);
        queue.push(next);
      }
    }
  }
  return distances;
}

export default function Spiffo1991({ onExit }) {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const [status, setStatus] = useState('intro');
  const [score, setScore] = useState(0);
  const [berriesLeft, setBerriesLeft] = useState(0);
  const [powerLeft, setPowerLeft] = useState(0);

  const reset = () => {
    const map = copyMap();
    let berries = 0;
    map.forEach((row) => row.forEach((cell) => { if (cell === '.' || cell === 'o') berries += 1; }));
    gameRef.current = {
      map,
      player: { x: 1, y: 1, direction: { x: 0, y: 0 }, next: { x: 1, y: 0 } },
      ghosts: [
        { x: 7, y: 7, spawn: { x: 7, y: 7 }, color: '#e85d5d' },
        { x: 6, y: 7, spawn: { x: 6, y: 7 }, color: '#e7a4d5' },
        { x: 8, y: 7, spawn: { x: 8, y: 7 }, color: '#66cbd2' },
      ],
      score: 0,
      berries,
      power: 0,
      tick: 0,
      over: false,
      won: false,
    };
    setScore(0);
    setBerriesLeft(berries);
    setPowerLeft(0);
  };

  useEffect(() => {
    reset();
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      const direction = DIRECTIONS.find((d) => d.key === event.key || d.alt === event.key.toLowerCase());
      if (!direction) return;
      event.preventDefault();
      if (gameRef.current?.player) gameRef.current.player.next = { x: direction.x, y: direction.y };
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let lastStep = 0;
    let alive = true;

    const draw = () => {
      const g = gameRef.current;
      if (!g) return;
      const width = canvas.width;
      const height = canvas.height;
      ctx.fillStyle = '#090d19';
      ctx.fillRect(0, 0, width, height);
      g.map.forEach((row, y) => row.forEach((cell, x) => {
        const px = x * TILE;
        const py = y * TILE;
        if (cell === '#') {
          ctx.fillStyle = '#263d65';
          ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
          ctx.strokeStyle = '#526e9c';
          ctx.strokeRect(px + 3, py + 3, TILE - 6, TILE - 6);
        } else if (cell === '.' || cell === 'o') {
          ctx.fillStyle = cell === 'o' ? '#fff0a8' : '#f4c77c';
          const radius = cell === 'o' ? 5 : 2.2;
          ctx.beginPath();
          ctx.arc(px + TILE / 2, py + TILE / 2, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }));

      const p = g.player;
      ctx.save();
      ctx.translate(p.x * TILE + TILE / 2, p.y * TILE + TILE / 2);
      ctx.fillStyle = '#d99b42';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2d4a0';
      ctx.beginPath();
      ctx.arc(0, 2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5b3b29';
      ctx.fillRect(-5, -8, 3, 3);
      ctx.fillRect(3, -8, 3, 3);
      ctx.fillStyle = '#d99b42';
      ctx.beginPath();
      ctx.moveTo(-7, -5); ctx.lineTo(-10, -13); ctx.lineTo(-2, -9); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(7, -5); ctx.lineTo(10, -13); ctx.lineTo(2, -9); ctx.fill();
      ctx.restore();

      g.ghosts.forEach((ghost) => {
        const scared = g.power > 0;
        const cx = ghost.x * TILE + TILE / 2;
        const cy = ghost.y * TILE + TILE / 2;
        ctx.fillStyle = scared ? '#4d79d8' : ghost.color;
        ctx.beginPath();
        ctx.arc(cx, cy - 1, 9, Math.PI, 0);
        ctx.lineTo(cx + 9, cy + 8);
        ctx.lineTo(cx + 4, cy + 5);
        ctx.lineTo(cx, cy + 8);
        ctx.lineTo(cx - 4, cy + 5);
        ctx.lineTo(cx - 9, cy + 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(cx - 3, cy - 2, 3, 0, Math.PI * 2); ctx.arc(cx + 4, cy - 2, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = scared ? '#fff' : '#17243a';
        ctx.fillRect(cx - 4, cy - 2, 2, 3); ctx.fillRect(cx + 3, cy - 2, 2, 3);
      });
      if (g.power > 0) {
        ctx.fillStyle = '#b7d5ff';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('SPIF​​FO СИЛЁН!', 8, 14);
      }
    };

    const step = () => {
      const g = gameRef.current;
      if (!g || g.over || g.won || status !== 'playing') return;
      const p = g.player;
      const tryMove = (d) => {
        const nx = p.x + d.x;
        const ny = p.y + d.y;
        if (isOpen(g.map, nx, ny)) { p.x = nx; p.y = ny; p.direction = d; return true; }
        return false;
      };
      if (!tryMove(p.next)) tryMove(p.direction);

      const cell = g.map[p.y][p.x];
      if (cell === '.' || cell === 'o') {
        g.map[p.y][p.x] = ' ';
        g.score += cell === 'o' ? 50 : 10;
        g.berries -= 1;
        if (cell === 'o') g.power = 70;
        setScore(g.score);
        setBerriesLeft(g.berries);
        setPowerLeft(g.power);
        if (g.berries <= 0) { g.won = true; setStatus('won'); return; }
      }
      if (g.power > 0) { g.power -= 1; setPowerLeft(g.power); }
      const distances = distanceMap(g.map, p);
      g.ghosts.forEach((ghost) => {
        const options = DIRECTIONS.map((d) => ({ x: ghost.x + d.x, y: ghost.y + d.y }))
          .filter((next) => isOpen(g.map, next.x, next.y));
        if (!options.length) return;
        options.sort((a, b) => {
          const da = distances.get(keyOf(a)) ?? 999;
          const db = distances.get(keyOf(b)) ?? 999;
          return g.power > 0 ? db - da : da - db;
        });
        const bestDistance = distances.get(keyOf(options[0])) ?? 999;
        const tied = options.filter((o) => (distances.get(keyOf(o)) ?? 999) === bestDistance);
        const choice = tied[Math.floor(Math.random() * tied.length)] || options[0];
        ghost.x = choice.x; ghost.y = choice.y;
        if (ghost.x === p.x && ghost.y === p.y) {
          if (g.power > 0) {
            g.score += 200; setScore(g.score);
            ghost.x = ghost.spawn.x; ghost.y = ghost.spawn.y;
          } else {
            g.over = true; setStatus('lost');
          }
        }
      });
    };

    const frame = (time) => {
      if (!alive) return;
      if (status === 'playing' && time - lastStep > 145) {
        lastStep = time;
        step();
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [status]);

  const start = () => {
    reset();
    setStatus('playing');
  };
  const setDirection = (direction) => {
    if (gameRef.current?.player) gameRef.current.player.next = direction;
  };

  return (
    <div className="spiffo-exe-shell">
      <div className="spiffo-exe-top"><span>SPIF​​FO1991.EXE</span><span>ARCADE PROGRAM · 1991</span><button onClick={onExit}>ЗАКРЫТЬ</button></div>
      {status === 'intro' ? (
        <div className="spiffo-exe-start">
          <div className="spiffo-exe-logo">SPIF​​FO<span>1991</span></div>
          <p>СОБЕРИ ВСЕ ЯГОДЫ. НЕ ДАЙ ТРЁМ ЛЕСНЫМ ЧУДИЩАМ ТЕБЯ ПОЙМАТЬ.</p>
          <button onClick={start}>НАЧАТЬ ИГРУ</button>
          <small>СТРЕЛКИ / WASD — ДВИЖЕНИЕ</small>
        </div>
      ) : (
        <>
          <div className="spiffo-exe-screen"><canvas ref={canvasRef} width={360} height={360} /></div>
          <div className="spiffo-exe-message">
            <strong>СЧЁТ: {score}</strong> · <strong>ЯГОД ОСТАЛОСЬ: {berriesLeft}</strong>
            {powerLeft > 0 && <span> · СИЛА: {powerLeft}</span>}
            {status === 'lost' && <p>ТРИ ЧУДИЩА ОКАЗАЛИСЬ БЫСТРЕЕ. ПОПРОБУЙ ЕЩЁ РАЗ.</p>}
            {status === 'won' && <p>ВСЕ ЯГОДЫ СОБРАНЫ! СПИФФО ПОБЕДИЛ!</p>}
          </div>
          <div className="spiffo-exe-controls">
            <span>СТРЕЛКИ / WASD — ДВИЖЕНИЕ</span>
            <div className="spiffo-exe-pad">
              <button onClick={() => setDirection({ x: 0, y: -1 })}>↑</button>
              <div><button onClick={() => setDirection({ x: -1, y: 0 })}>←</button><button onClick={() => setDirection({ x: 0, y: 1 })}>↓</button><button onClick={() => setDirection({ x: 1, y: 0 })}>→</button></div>
            </div>
          </div>
          {(status === 'lost' || status === 'won') && <button className="spiffo-exe-restart" onClick={start}>ИГРАТЬ СНОВА</button>}
        </>
      )}
    </div>
  );
}
