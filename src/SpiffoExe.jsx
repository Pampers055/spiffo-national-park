import { useEffect, useRef, useState } from 'react';
import './SpiffoExe.css';

const MAP = [
  '############',
  '#..........#',
  '#.####.###.#',
  '#....#.....#',
  '###..#.###.#',
  '#....#...#.#',
  '#.######.#.#',
  '#........#.#',
  '#.########.#',
  '#..........#',
  '#.########.#',
  '############',
];

export default function SpiffoExe({ onExit }) {
  const canvasRef = useRef(null);
  const keysRef = useRef({});
  const playerRef = useRef({ x: 1.5, y: 1.5, angle: 0.08 });
  const [won, setWon] = useState(false);
  const [started, setStarted] = useState(false);
  const [message, setMessage] = useState('НАЙДИТЕ СЛУЖЕБНУЮ ДОРОГУ. НЕ СХОДИТЕ С ТРОПЫ.');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const width = 320;
    const height = 200;
    let frame = 0;
    let running = true;
    let last = performance.now();
    const zBuffer = new Array(width).fill(0);

    const isWall = (x, y) => {
      const mx = Math.floor(x); const my = Math.floor(y);
      return !MAP[my] || MAP[my][mx] !== '.';
    };
    const move = (dx, dy) => {
      const p = playerRef.current;
      if (!isWall(p.x + dx, p.y)) p.x += dx;
      if (!isWall(p.x, p.y + dy)) p.y += dy;
    };
    const render = (now) => {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, 0.04); last = now;
      const keys = keysRef.current;
      const p = playerRef.current;
      const turn = (keys.ArrowRight || keys.KeyE ? 1 : 0) - (keys.ArrowLeft || keys.KeyQ ? 1 : 0);
      p.angle += turn * dt * 1.9;
      const forward = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
      const side = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
      if (forward || side) {
        const speed = dt * (keys.ShiftLeft ? 2.4 : 1.65);
        move((Math.cos(p.angle) * forward - Math.sin(p.angle) * side) * speed, (Math.sin(p.angle) * forward + Math.cos(p.angle) * side) * speed);
      }

      ctx.fillStyle = '#17251d'; ctx.fillRect(0, 0, width, height / 2);
      ctx.fillStyle = '#494b36'; ctx.fillRect(0, height / 2, width, height / 2);
      for (let y = height / 2; y < height; y += 1) {
        const shade = Math.max(0, 1 - (y - height / 2) / (height / 2));
        ctx.fillStyle = `rgb(${Math.floor(42 + shade * 23)},${Math.floor(43 + shade * 25)},${Math.floor(29 + shade * 15)})`;
        ctx.fillRect(0, y, width, 1);
      }
      for (let x = 0; x < width; x += 1) {
        const cameraX = (2 * x / width) - 1;
        const rayAngle = p.angle + Math.atan(cameraX * 0.66);
        const rayX = Math.cos(rayAngle); const rayY = Math.sin(rayAngle);
        let mapX = Math.floor(p.x); let mapY = Math.floor(p.y);
        const deltaX = Math.abs(1 / (rayX || 0.00001)); const deltaY = Math.abs(1 / (rayY || 0.00001));
        const stepX = rayX < 0 ? -1 : 1; const stepY = rayY < 0 ? -1 : 1;
        let sideX = (rayX < 0 ? p.x - mapX : mapX + 1 - p.x) * deltaX;
        let sideY = (rayY < 0 ? p.y - mapY : mapY + 1 - p.y) * deltaY;
        let sideHit = 0; let hit = false; let guard = 0;
        while (!hit && guard < 40) {
          guard++;
          if (sideX < sideY) { sideX += deltaX; mapX += stepX; sideHit = 0; }
          else { sideY += deltaY; mapY += stepY; sideHit = 1; }
          if (!MAP[mapY] || MAP[mapY][mapX] !== '.') hit = true;
        }
        let distance = sideHit === 0 ? sideX - deltaX : sideY - deltaY;
        distance = Math.max(0.08, distance * Math.cos(rayAngle - p.angle));
        zBuffer[x] = distance;
        const wallHeight = Math.min(height * 2, height / distance);
        const top = Math.floor((height - wallHeight) / 2);
        const fog = Math.max(0.16, 1 - distance / 9);
        const sideShade = sideHit ? 0.68 : 1;
        const stripe = ((mapX * 13 + mapY * 7) % 4) * 2;
        const r = Math.floor((57 + stripe) * fog * sideShade);
        const g = Math.floor((79 + stripe) * fog * sideShade);
        const b = Math.floor((47 + stripe) * fog * sideShade);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, top, 1, wallHeight);
        if ((mapX + mapY) % 3 === 0 && x % 8 === 0) { ctx.fillStyle = `rgba(15,20,13,${0.25 * fog})`; ctx.fillRect(x, top, 1, wallHeight); }
      }
      // A tiny green trail marker ahead, drawn as a distant billboard.
      const markerX = 10.5 - p.x; const markerY = 9.5 - p.y;
      const markerDist = Math.hypot(markerX, markerY);
      let markerAngle = Math.atan2(markerY, markerX) - p.angle;
      while (markerAngle > Math.PI) markerAngle -= Math.PI * 2;
      while (markerAngle < -Math.PI) markerAngle += Math.PI * 2;
      if (Math.abs(markerAngle) < 0.48 && markerDist > 0.4) {
        const sx = Math.floor(width / 2 + Math.tan(markerAngle) * width * 0.72);
        const sy = height / 2;
        const size = Math.min(42, 34 / markerDist);
        if (sx >= 0 && sx < width && markerDist < zBuffer[sx]) {
          ctx.fillStyle = '#b7b17a'; ctx.fillRect(sx - size / 2, sy - size, size, size * 1.35);
          ctx.fillStyle = '#243b2a'; ctx.fillRect(sx - size / 2 + 3, sy - size + 3, size - 6, size - 6);
          ctx.fillStyle = '#d6d1a5'; ctx.fillRect(sx - size / 2 + 5, sy - size + 8, size - 10, 2);
        }
      }
      // Retro HUD strip.
      ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(0, 184, width, 16);
      ctx.fillStyle = '#d7d2a8'; ctx.font = '8px monospace'; ctx.fillText('SPNP FIELD TEST  /  1993', 6, 195);
      ctx.fillText(`X ${p.x.toFixed(1)}  Y ${p.y.toFixed(1)}`, 230, 195);
      if (p.x > 9.7 && p.y > 8.7) { setWon(true); setMessage('СЛУЖЕБНАЯ ДОРОГА НАЙДЕНА. ТЕСТ ЗАВЕРШЁН.'); }
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    const onKeyDown = (event) => { if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(event.key)) event.preventDefault(); keysRef.current[event.code] = true; };
    const onKeyUp = (event) => { keysRef.current[event.code] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => { running = false; cancelAnimationFrame(frame); window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); };
  }, [started]);

  const hold = (code, value) => { keysRef.current[code] = value; };
  const begin = () => { setStarted(true); setMessage('ИЩИТЕ СЛУЖЕБНУЮ ДОРОГУ.'); };
  return <div className="spiffo-exe-shell">
    <div className="spiffo-exe-top"><span>SPiFFO.EXE</span><span>FIELD TEST BUILD 0.3 / 1993</span><button onClick={onExit}>ВЫХОД ×</button></div>
    {!started ? <div className="spiffo-exe-start"><div className="spiffo-exe-logo">SPiFFO<span>.EXE</span></div><p>НЕОФИЦИАЛЬНАЯ ПРОГРАММА. АВТОР НЕ УКАЗАН.</p><p>Небольшая прогулка по тестовому участку парка.</p><button onClick={begin}>НАЧАТЬ</button><small>WASD - движение · мышь не используется · ESC не назначен</small></div> : <>
      <div className="spiffo-exe-screen"><canvas ref={canvasRef} width="320" height="200" /></div>
      <div className="spiffo-exe-message">{won ? '✓ ' : '▶ '}{message}</div>
      <div className="spiffo-exe-controls"><div className="spiffo-exe-pad"><button onPointerDown={() => hold('ArrowUp', true)} onPointerUp={() => hold('ArrowUp', false)} onPointerLeave={() => hold('ArrowUp', false)}>↑</button><div><button onPointerDown={() => hold('ArrowLeft', true)} onPointerUp={() => hold('ArrowLeft', false)} onPointerLeave={() => hold('ArrowLeft', false)}>←</button><button onPointerDown={() => hold('ArrowDown', true)} onPointerUp={() => hold('ArrowDown', false)} onPointerLeave={() => hold('ArrowDown', false)}>↓</button><button onPointerDown={() => hold('ArrowRight', true)} onPointerUp={() => hold('ArrowRight', false)} onPointerLeave={() => hold('ArrowRight', false)}>→</button></div></div><span>WASD / СТРЕЛКИ - ДВИЖЕНИЕ И ПОВОРОТ</span></div>
      {won && <button className="spiffo-exe-restart" onClick={() => { playerRef.current = { x:1.5,y:1.5,angle:0.08 }; setWon(false); setMessage('НАЙДИТЕ СЛУЖЕБНУЮ ДОРОГУ.'); }}>ПОВТОРИТЬ</button>}
    </>}
  </div>;
}
