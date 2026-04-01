/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// --- Constants & Types ---
const VW = 900;
const VH = 560;
const WW = 3400;
const WH = 720;
const DAY_SPEED = 0.0001;

const CHARS = [
  { id: 'ninja', name: 'النينجا', role: 'عميل سري', hp: 80, spd: 4.0, atk: 82, def: 30, wpns: ['dagger', 'shuriken', 'smoke'], col: '#1a1a1a', acc: '#cc2222', desc: 'أسرع المقاتلين. يضرب ويختفي. شوريكن لمسافة بعيدة وقنبلة دخان للهرب.' },
  { id: 'knight', name: 'الفارس', role: 'حارس الخليفة', hp: 150, spd: 2.2, atk: 65, def: 85, wpns: ['sword', 'shield', 'lance'], col: '#888', acc: '#cc2222', desc: 'أكثر المحاربين صموداً. درع سميك وحربة طويلة تخترق الصفوف.' },
  { id: 'wizard', name: 'الساحر', role: 'ساحر المعركة', hp: 70, spd: 2.9, atk: 98, def: 22, wpns: ['staff', 'fireball', 'lightning'], col: '#5533aa', acc: '#ffdd00', desc: 'أقوى هجوم في الجيش. كرات النار والصواعق تجتاح أعداء متعددين.' },
  { id: 'pirate', name: 'القرصان', role: 'قائد البحرية', hp: 95, spd: 3.1, atk: 78, def: 45, wpns: ['hook', 'pistol', 'bomb'], col: '#aa2211', acc: '#ffcc00', desc: 'قرصان المعارك. مسدسه للمسافات والقنبلة لتفريق المجموعات.' },
  { id: 'robot', name: 'الروبوت', role: 'آلة الحرب', hp: 130, spd: 2.4, atk: 76, def: 72, wpns: ['laser', 'fist', 'shield'], col: '#2255cc', acc: '#00ffaa', desc: 'لا يتعب ولا يخاف. الليزر يقطع المسافات والقبضة تحطم الدروع.' },
  { id: 'prince', name: 'الأمير', role: 'قائد الفرسان', hp: 105, spd: 2.8, atk: 72, def: 60, wpns: ['sword', 'bow', 'smoke'], col: '#7711bb', acc: '#ffcc00', desc: 'ابن السلطان. يجمع بين القيادة والتسلل. القوس للمسافة والدخان للهرب.' },
  { id: 'princess', name: 'الأميرة', role: 'فارسة الضوء', hp: 75, spd: 3.3, atk: 90, def: 35, wpns: ['bow', 'magic', 'smoke'], col: '#cc2288', acc: '#ffeeaa', desc: 'أدق رامية في الجيش. تستخدم الدخان للتسلل خلف خطوط الأعداء.' },
  { id: 'sultan', name: 'السلطان', role: 'قائد الجيش', hp: 130, spd: 2.6, atk: 78, def: 65, wpns: ['sword', 'command', 'smoke'], col: '#8B0000', acc: '#ffcc00', isSultan: true, desc: 'الجيش كله تحت أمره. يمتلك قنابل دخان للتسلل وإصدار الأوامر.' },
  { id: 'sheikh', name: 'الشيخ', role: 'عالم الدين', hp: 90, spd: 2.5, atk: 55, def: 50, wpns: ['staff', 'prayer', 'sword'], col: '#f0ebe0', acc: '#44cc44', desc: 'حكمته سلاح والدعاء يشفي. يسكن المسجد ويجيب على أسئلة الدين.' },
  { id: 'warrior', name: 'المحارب', role: 'جندي عثماني', hp: 115, spd: 2.9, atk: 88, def: 55, wpns: ['sword', 'spear', 'axe'], col: '#6b5a40', acc: '#cc1111', desc: 'الجندي العثماني الحقيقي. رمحه يصل البعيد والفأس تخترق الدروع.' },
];

const WPNS: Record<string, any> = {
  sword: { n: 'سيف', dmg: 35, rng: 58, cd: 26, type: 'm', col: '#ddd' },
  dagger: { n: 'خنجر', dmg: 24, rng: 40, cd: 17, type: 'm', col: '#bbb' },
  shuriken: { n: 'شوريكن', dmg: 20, rng: 290, cd: 14, type: 'r', col: '#888' },
  smoke: { n: 'دخان', dmg: 0, rng: 0, cd: 70, type: 's', col: '#aaa' },
  shield: { n: 'درع', dmg: 18, rng: 42, cd: 20, type: 'm', col: '#888' },
  lance: { n: 'حربة طويلة', dmg: 46, rng: 85, cd: 40, type: 'm', col: '#8B6' },
  staff: { n: 'عصا', dmg: 38, rng: 70, cd: 32, type: 'm', col: '#8B6914' },
  fireball: { n: 'كرة نار', dmg: 56, rng: 340, cd: 44, type: 'r', col: '#ff6600' },
  lightning: { n: 'صاعقة', dmg: 65, rng: 290, cd: 55, type: 'r', col: '#aaddff' },
  hook: { n: 'خطاف', dmg: 30, rng: 82, cd: 22, type: 'm', col: '#888' },
  pistol: { n: 'مسدس', dmg: 48, rng: 420, cd: 58, type: 'r', col: '#444' },
  bomb: { n: 'قنبلة', dmg: 72, rng: 180, cd: 90, type: 'r', col: '#555' },
  laser: { n: 'ليزر', dmg: 50, rng: 460, cd: 11, type: 'r', col: '#00ffaa' },
  fist: { n: 'قبضة', dmg: 40, rng: 40, cd: 20, type: 'm', col: '#4488ff' },
  bow: { n: 'قوس', dmg: 34, rng: 440, cd: 30, type: 'r', col: '#8B6914' },
  magic: { n: 'سحر', dmg: 48, rng: 300, cd: 40, type: 'r', col: '#aa44ff' },
  scepter: { n: 'صولجان', dmg: 30, rng: 50, cd: 28, type: 'm', col: '#ffcc00' },
  command: { n: 'أمر الجيش', dmg: 0, rng: 0, cd: 120, type: 's', col: '#ffcc00' },
  prayer: { n: 'دعاء', dmg: 0, rng: 200, cd: 65, type: 'h', col: '#44cc44' },
  axe: { n: 'فأس', dmg: 50, rng: 55, cd: 38, type: 'm', col: '#888' },
  spear: { n: 'رمح', dmg: 42, rng: 88, cd: 34, type: 'm', col: '#8B6914' },
};

const ROOMS: Record<string, any> = {
  throneRoom: { label: 'قاعة العرش', ox: 120, oy: 120, rw: 340, rh: 280, floor: '#6b4c2a', wall: '#5a3d1f' },
  mosqueInner: { label: 'المسجد', ox: 80, oy: 120, rw: 300, rh: 280, floor: '#3a5a3a', wall: '#2a4a2a' },
  armory: { label: 'المسلحة', ox: 80, oy: 120, rw: 280, rh: 240, floor: '#4a4040', wall: '#3a3030' },
  crusadeHall: { label: 'قاعة القادة', ox: 80, oy: 120, rw: 340, rh: 280, floor: '#5a5a5a', wall: '#444' },
};

const ZONES = [
  { id: 'ottGate', wx: 362, wy: 200, ww: 36, wh: 80, room: null, label: 'بوابة القلعة', side: 'ott' },
  { id: 'mosqueEntrance', wx: 530, wy: 390, ww: 40, wh: 30, room: 'mosqueInner', label: 'ادخل المسجد', side: 'ott' },
  { id: 'armoryEntrance', wx: 130, wy: 420, ww: 40, wh: 30, room: 'armory', label: 'ادخل المسلحة', side: 'ott' },
  { id: 'throneEntry', wx: 220, wy: 160, ww: 40, wh: 30, room: 'throneRoom', label: 'قاعة العرش', side: 'ott' },
  { id: 'crusadeEntry', wx: 2620, wy: 270, ww: 40, wh: 30, room: 'crusadeHall', label: 'قاعة القادة', side: 'crus' },
];

// --- Helper Functions ---
function lerpColor(a: string, b: string, t: number) {
  const p = (s: string) => parseInt(s.slice(1), 16);
  const r1 = p(a), r2 = p(b);
  const rr = ((r1 >> 16) + (((r2 >> 16) - (r1 >> 16)) * t)) | 0;
  const rg = (((r1 >> 8) & 0xff) + ((((r2 >> 8) & 0xff) - ((r1 >> 8) & 0xff)) * t)) | 0;
  const rb = ((r1 & 0xff) + (((r2 & 0xff) - (r1 & 0xff)) * t)) | 0;
  return '#' + ((rr << 16) | (rg << 8) | rb).toString(16).padStart(6, '0');
}

function skyColor(dayT: number) {
  const t = dayT % 1;
  if (t < .25) { const f = t / .25; return lerpColor('#ff8844', '#87ceeb', f); }
  if (t < .5) { const f = (t - .25) / .25; return lerpColor('#87ceeb', '#ff6633', f); }
  if (t < .75) { const f = (t - .5) / .25; return lerpColor('#ff6633', '#111133', f); }
  const f = (t - .75) / .25; return lerpColor('#111133', '#ff8844', f);
}

// --- Components ---

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'select' | 'game' | 'over' | 'win'>('select');
  const [chosenChar, setChosenChar] = useState<any>(null);
  const [dialog, setDialog] = useState<{ open: boolean; npc: any; body: string; opts: any[]; showInput: boolean } | null>(null);
  const [loading, setLoading] = useState(false);
  const [gold, setGold] = useState(100);
  const [kills, setKills] = useState(0);
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [xpNext, setXpNext] = useState(120);
  const [sultanOrder, setSultanOrder] = useState('الجيش في وضع الدفاع');
  const [enemyOrder, setEnemyOrder] = useState('الصليبيون في وضع الاستعداد');
  const [attackPercent, setAttackPercent] = useState(60);
  const [recruitOpen, setRecruitOpen] = useState(false);

  const gameRef = useRef<any>({
    player: null,
    enemies: [],
    allies: [],
    npcs: [],
    horse: null,
    projs: [],
    parts: [],
    floats: [],
    cam: { x: 0, y: 80, shake: 0 },
    keys: {},
    mx: 0,
    my: 0,
    mClick: false,
    frm: 0,
    dayT: 0.1,
    room: null,
    weather: { type: 'rain', t: 0, lightning: 0 },
    hitStop: 0,
    clouds: Array.from({ length: 15 }, () => ({
      x: Math.random() * WW,
      y: Math.random() * 150,
      s: 0.2 + Math.random() * 0.5,
      w: 100 + Math.random() * 100
    })),
  });

  const aiRef = useRef<GoogleGenAI | null>(null);

  useEffect(() => {
    if (process.env.GEMINI_API_KEY) {
      aiRef.current = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
  }, []);

  useEffect(() => {
    if (!dialog) setRecruitOpen(false);
  }, [dialog]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const loop = () => {
      const g = gameRef.current;
      if (g.hitStop > 0) {
        g.hitStop--;
        animationFrameId = requestAnimationFrame(loop);
        return;
      }
      
      // Adrenaline Slow Motion
      const isLowHp = g.player && g.player.hp / g.player.maxHp < 0.2;
      const bossDead = g.enemies.find((e: any) => e.isBoss && e.dead && e.deathT > 0);
      if ((isLowHp || bossDead) && g.frm % 2 === 0) {
        animationFrameId = requestAnimationFrame(loop);
        draw(ctx);
        return;
      }

      g.frm++;
      g.dayT += DAY_SPEED;

      if (gameState === 'game' && !dialog?.open) {
        updateGame();
      }

      draw(ctx);
      animationFrameId = requestAnimationFrame(loop);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      gameRef.current.keys[e.code] = true;
      if (e.code === 'KeyE' && gameState === 'game' && !dialog?.open) {
        handleInteraction();
      }
      if (e.code === 'KeyF' && gameState === 'game' && !dialog?.open) {
        if (gameRef.current.player) {
          gameRef.current.player.attack(gameRef.current.enemies);
        }
      }
      if (e.code === 'Space' && gameState === 'game' && !dialog?.open) {
        if (gameRef.current.player) {
          gameRef.current.player.specialAtk(gameRef.current.enemies);
        }
      }
      if (e.code === 'Digit1' && gameRef.current.player) gameRef.current.player.wpIdx = 0;
      if (e.code === 'Digit2' && gameRef.current.player) gameRef.current.player.wpIdx = 1;
      if (e.code === 'Digit3' && gameRef.current.player) gameRef.current.player.wpIdx = 2;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      gameRef.current.keys[e.code] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const updateGame = () => {
      const g = gameRef.current;
      if (!g.player) return;

      // Update Weather
      g.clouds.forEach((c: any) => {
        c.x += c.s;
        if (c.x > WW) c.x = -c.w;
      });

      if (g.weather.type === 'rain') {
        g.weather.t++;
        if (Math.random() < 0.002) {
          g.weather.lightning = 10;
          g.cam.shake = 15;
        }
        if (g.weather.lightning > 0) g.weather.lightning--;
        
        // Spawn rain particles
        for (let i = 0; i < 3; i++) {
          const rx = g.cam.x + Math.random() * VW;
          const ry = g.cam.y - 20;
          g.parts.push({
            x: rx, y: ry,
            vx: -1, vy: 10 + Math.random() * 5,
            life: 60, maxLife: 60, r: 1, col: 'rgba(150,150,255,0.4)', rain: true
          });
          // Splash on ground
          if (Math.random() > 0.9) {
            g.parts.push({
              x: rx, y: g.cam.y + VH - Math.random() * 100, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 2,
              life: 10, maxLife: 10, r: 1, col: 'rgba(200,200,255,0.5)', splash: true
            });
          }
        }
      }

      // Update Player
      g.player.update(g.keys, g.room);
      g.horse?.update();
      if (g.player.dead && g.player.deathT === 0) {
        const boss = g.enemies.find((e: any) => e.isBoss && !e.dead);
        if (boss && !g.player.secondWind) {
          g.player.hp = g.player.maxHp;
          g.player.dead = false;
          g.player.secondWind = true;
          g.allies.forEach((a: any) => { a.hp = 0; a.dead = true; a.deathT = 60; });
          spawnFloat(g.player.x, g.player.y - 60, 'المواجهة الأخيرة! سقط جيشك!', '#ff4444', true);
        } else {
          setGameState('over');
        }
      }
      g.cam.x = g.room ? ROOMS[g.room].ox - 80 : Math.max(0, Math.min(WW - VW, g.player.x - VW / 2));
      g.cam.y = g.room ? ROOMS[g.room].oy - 80 : Math.max(0, Math.min(WH - VH, g.player.y - VH / 2));

      if (g.cam.shake > 0) {
        g.cam.x += (Math.random() - 0.5) * g.cam.shake;
        g.cam.y += (Math.random() - 0.5) * g.cam.shake;
        g.cam.shake *= 0.9;
        if (g.cam.shake < 0.5) g.cam.shake = 0;
      }

      // Update Enemies & Allies
      g.enemies.forEach((e: any) => e.update(g.player, g.allies));
      g.allies.forEach((a: any) => a.update(g.enemies));

      // Filter dead
      g.enemies = g.enemies.filter((e: any) => !e.dead || e.deathT > 0);
      g.allies = g.allies.filter((a: any) => !a.dead || a.deathT > 0);

      // Periodic Spawning
      if (g.frm % 400 === 0 && g.enemies.length < 30 && !g.room) {
        const randomChar = CHARS[Math.floor(Math.random() * CHARS.length)];
        g.enemies.push(new Enemy(WW - 100, 150 + Math.random() * 450, randomChar, 'attack'));
      }
      if (g.frm % 800 === 0 && g.allies.length < 20 && !g.room) {
        const randomChar = CHARS[Math.floor(Math.random() * CHARS.length)];
        g.allies.push(new Ally(100, 150 + Math.random() * 450, randomChar, 'attack'));
      }

      // Update Projectiles & Particles
      if (g.frm % 300 === 0 && !g.room) {
        // Enemy Commander AI Logic
        const enemyCount = g.enemies.filter((e: any) => !e.dead && e.role !== 'wall').length;
        const allyCount = g.allies.filter((a: any) => !a.dead && a.role !== 'wall').length + 1; // +1 for player
        const playerNearBase = g.player.x > 2000;
        
        if (playerNearBase || enemyCount > allyCount * 1.5) {
          applyEnemyOrders(90); // Aggressive attack
        } else if (enemyCount < allyCount * 0.7) {
          applyEnemyOrders(20); // Retreat to defense
        } else {
          applyEnemyOrders(50); // Balanced
        }
      }

      g.projs = g.projs.filter((p: any) => p.dist < p.rng && !p.hit);
      g.projs.forEach((p: any) => {
        p.x += p.vx; p.y += p.vy; p.dist += Math.hypot(p.vx, p.vy);
        // Collision
        if (p.team === 'ott') {
          g.enemies.forEach((e: any) => {
            if (!e.dead && !p.hit && Math.hypot(e.x - p.x, e.y - p.y) < 22) {
              p.hit = true; e.takeDmg(p.dmg, p.x, p.y);
            }
          });
        } else {
          // Check player
          if (!g.player.dead && !p.hit && Math.hypot(g.player.x - p.x, g.player.y - p.y) < 22) {
            p.hit = true; g.player.takeDmg(p.dmg);
          }
          // Check allies
          if (!p.hit) {
            g.allies.forEach((a: any) => {
              if (!a.dead && !p.hit && Math.hypot(a.x - p.x, a.y - p.y) < 22) {
                p.hit = true; a.takeDmg(p.dmg, p.x, p.y);
              }
            });
          }
        }
      });

      g.parts = g.parts.filter((p: any) => p.life > 0);
      g.parts.forEach((p: any) => { 
        if (!p.stain) {
          p.x += p.vx; p.y += p.vy; 
          if (!p.smoke && !p.bird && !p.rain) p.vy += 0.1; 
          if (p.bird) {
            p.vy = Math.sin(g.frm * 0.1) * 0.5;
            if (p.x < -100 || p.x > WW + 100) p.life = 0;
          }
        }
        p.life--; 
      });

      spawnBird();

      g.floats = g.floats.filter((f: any) => f.life > 0);
      g.floats.forEach((f: any) => f.life--);

      // Level Up Check
      if (xp >= xpNext) {
        setLevel(l => l + 1);
        setXp(x => x - xpNext);
        setXpNext(xn => Math.round(xn * 1.4));
        g.player.hp = Math.min(g.player.maxHp, g.player.hp + 30);
        spawnFloat(g.player.x, g.player.y - 40, '⬆ مستوى ' + (level + 1), '#ffcc44', true);
        g.cam.shake = 30;
        g.weather.lightning = 15; // Flash effect
      }

      if (g.player.dead && g.player.deathT <= 0) {
        setGameState('over');
      }
    };

    const draw = (ctx: CanvasRenderingContext2D) => {
      ctx.clearRect(0, 0, VW, VH);
      const g = gameRef.current;

      if (gameState === 'select') {
        drawCharSelect(ctx);
        return;
      }

      if (gameState === 'over') {
        drawGameOver(ctx);
        return;
      }

      if (gameState === 'win') {
        drawWin(ctx);
        return;
      }

      const cx = g.cam.x, cy = g.cam.y;
      if (g.room) drawRoomInterior(ctx, g.room, cx, cy);
      else drawWorld(ctx, g.dayT, cx, cy);

      // Weather Overlay
      if (g.weather.lightning > 0) {
        ctx.fillStyle = `rgba(255,255,255,${g.weather.lightning / 10 * 0.3})`;
        ctx.fillRect(0, 0, VW, VH);
      }
      if (g.weather.type === 'rain') {
        ctx.fillStyle = 'rgba(0,0,50,0.1)';
        ctx.fillRect(0, 0, VW, VH);
      }

      // Night Overlay
      if (g.dayT > 0.5) {
        ctx.fillStyle = `rgba(0,0,30,${(g.dayT - 0.5) * 1.2})`;
        ctx.fillRect(0, 0, VW, VH);
      }

      // Vignette
      const grad = ctx.createRadialGradient(VW / 2, VH / 2, VW / 4, VW / 2, VH / 2, VW / 1.2);
      const isLowHp = g.player && g.player.hp / g.player.maxHp < 0.3;
      const vigCol = isLowHp ? 'rgba(150,0,0,0.5)' : 'rgba(0,0,0,0.3)';
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, vigCol);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VW, VH);

      // Low HP Blood Splatter on screen
      if (isLowHp) {
        ctx.fillStyle = 'rgba(150,0,0,0.1)';
        for (let i = 0; i < 5; i++) {
          const bx = (i * 777) % VW, by = (i * 999) % VH;
          ctx.beginPath(); ctx.arc(bx, by, 20 + Math.sin(g.frm * 0.1) * 10, 0, Math.PI * 2); ctx.fill();
        }
      }

      g.parts.filter((p: any) => p.stain).forEach((p: any) => {
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.ellipse(p.x - cx, p.y - cy, p.r, p.r * 0.4, 0, 0, Math.PI * 2); ctx.fill();
      });

      g.parts.filter((p: any) => p.bird).forEach((p: any) => {
        const sx = p.x - cx, sy = p.y - cy;
        ctx.fillStyle = p.col;
        ctx.beginPath();
        const wing = Math.sin(g.frm * 0.2) * 5;
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 5, sy - wing);
        ctx.lineTo(sx + 5, sy - wing);
        ctx.fill();
      });

      g.parts.filter((p: any) => p.rain).forEach((p: any) => {
        ctx.strokeStyle = p.col;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x - cx, p.y - cy);
        ctx.lineTo(p.x - cx - 2, p.y - cy + 10);
        ctx.stroke();
      });

      g.parts.filter((p: any) => p.splash).forEach((p: any) => {
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x - cx, p.y - cy, p.r, 0, Math.PI * 2); ctx.fill();
      });

      // Entities
      if (!g.room) {
        // Dynamic Light around player
        ctx.save();
        ctx.globalCompositeOperation = 'overlay';
        const lGrad = ctx.createRadialGradient(g.player.x - cx, g.player.y - cy, 0, g.player.x - cx, g.player.y - cy, 150);
        lGrad.addColorStop(0, 'rgba(255,255,200,0.2)');
        lGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = lGrad;
        ctx.fillRect(0, 0, VW, VH);
        ctx.restore();

        g.horse?.draw(ctx, cx, cy);
        g.allies.forEach((a: any) => a.draw(ctx, cx, cy));
        g.enemies.forEach((e: any) => e.draw(ctx, cx, cy));
        g.npcs.forEach((n: any) => {
          const sx = n.x - cx, sy = n.y - cy;
          const dist = Math.hypot(g.player.x - n.x, g.player.y - n.y);
          if (dist < 70) {
            ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.roundRect(sx - 50, sy - 90, 100, 24, 4); ctx.fill();
            ctx.fillStyle = '#ffcc44'; ctx.font = 'bold 12px Tajawal'; ctx.textAlign = 'center';
            ctx.fillText('اضغط E للتحدث', sx, sy - 74);
          }
          ctx.save(); ctx.translate(sx, sy);
          drawNPCSprite(ctx, n.type, n.type === 'sultan' ? '#8B0000' : '#f0ebe0', Math.sin(g.frm * 0.03) * 3);
          ctx.restore();
          ctx.fillStyle = '#ffcc44'; ctx.font = 'bold 11px Tajawal'; ctx.textAlign = 'center';
          ctx.fillText(n.name, sx, sy - 44);
        });
      } else {
        g.npcs.forEach((n: any) => {
          if ((g.room === 'mosqueInner' && n.type === 'sheikh') || (g.room === 'throneRoom' && n.type === 'sultan')) {
            const sx = n.x - cx, sy = n.y - cy;
            const dist = Math.hypot(g.player.x - n.x, g.player.y - n.y);
            if (dist < 70) {
              ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.roundRect(sx - 50, sy - 90, 100, 24, 4); ctx.fill();
              ctx.fillStyle = '#ffcc44'; ctx.font = 'bold 12px Tajawal'; ctx.textAlign = 'center';
              ctx.fillText('اضغط E للتحدث', sx, sy - 74);
            }
            ctx.save(); ctx.translate(sx, sy);
            drawNPCSprite(ctx, n.type, n.type === 'sultan' ? '#8B0000' : '#f0ebe0', Math.sin(g.frm * 0.03) * 3);
            ctx.restore();
            ctx.fillStyle = '#ffcc44'; ctx.font = 'bold 11px Tajawal'; ctx.textAlign = 'center';
            ctx.fillText(n.name, sx, sy - 44);
          }
        });
      }

      g.player?.draw(ctx, cx, cy);
      drawParticles(ctx, cx, cy);
      drawHUD(ctx);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [gameState, chosenChar, dialog, xp, xpNext, level]);

  // --- Game Logic Classes (simplified for React context) ---
  class Entity {
    x: number; y: number; dead = false; deathT = 0;
    constructor(x: number, y: number) { this.x = x; this.y = y; }
  }

  class Player extends Entity {
    char: any; hp: number; maxHp: number; wpIdx = 0; wpCds = [0, 0, 0]; dir = 1; onHorse = false;
    atkAnim = 0; hitAnim = 0; invTimer = 0; special = 0; maxSpecial = 100; smokeActive = false; smokeT = 0; secondWind = false;
    stamina = 100; maxStamina = 100;
    constructor(charDef: any, x: number, y: number) {
      super(x, y); this.char = charDef; this.hp = charDef.hp; this.maxHp = charDef.hp;
    }
    update(keys: any, room: string | null) {
      if (this.dead) { this.deathT--; return; }
      this.wpCds.forEach((c, i) => { if (c > 0) this.wpCds[i]--; });
      if (this.atkAnim > 0) this.atkAnim--;
      if (this.hitAnim > 0) this.hitAnim--;
      if (this.invTimer > 0) this.invTimer--;
      if (this.smokeT > 0) this.smokeT--; else this.smokeActive = false;

      let dx = 0, dy = 0;
      if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) dx += 1;
      if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
      
      const isRunning = keys['ShiftLeft'] || keys['ShiftRight'];
      if (isRunning && (dx || dy) && this.stamina > 0) {
        this.stamina -= 0.5;
      } else {
        this.stamina = Math.min(this.maxStamina, this.stamina + 0.2);
      }

      if (dx || dy) {
        const m = Math.sqrt(dx * dx + dy * dy);
        dx /= m; dy /= m;
        if (dx !== 0) this.dir = dx > 0 ? 1 : -1;
      }
      let spd = this.onHorse ? this.char.spd * 2.1 : this.char.spd;
      if (isRunning && this.stamina > 0) spd *= 1.5;
      let nx = this.x + dx * spd, ny = this.y + dy * spd;

      if (room) {
        const r = ROOMS[room];
        nx = Math.max(r.ox + 20, Math.min(r.ox + r.rw - 20, nx));
        ny = Math.max(r.oy + 20, Math.min(r.oy + r.rh - 20, ny));
      } else {
        nx = Math.max(20, Math.min(WW - 20, nx));
        ny = Math.max(100, Math.min(WH - 50, ny));
      }
      this.x = nx; this.y = ny;
      if (dx !== 0 || dy !== 0) spawnDust(this.x, this.y);
    }
    takeDmg(dmg: number) {
      const g = gameRef.current;
      const allies = g.allies.filter((a: any) => !a.dead);
      const hasAllies = allies.length > 0;
      
      if (this.invTimer > 0 || this.dead || this.smokeActive) {
        return;
      }

      let actualDmg = dmg;
      if (hasAllies) {
        // Reduced damage if allies are present, and distribute some damage to allies
        actualDmg = Math.round(dmg * 0.3);
        const allyToTakeDmg = allies[Math.floor(Math.random() * allies.length)];
        allyToTakeDmg.takeDmg(Math.round(dmg * 0.7), this.x, this.y);
        spawnFloat(this.x, this.y - 40, 'درع الحلفاء! (-70%)', '#44ccff');
      }

      this.hp -= actualDmg; this.hitAnim = 10; this.invTimer = 30;
      g.cam.shake = 10;
      spawnBlood(this.x, this.y - 20, 8);
      if (this.hp <= 0) { this.hp = 0; this.dead = true; this.deathT = 120; }
    }
    attack(enemies: any[]) {
      const wi = this.wpIdx;
      if (this.wpCds[wi] > 0 || this.dead) return;
      const w = WPNS[this.char.wpns[wi]];
      this.wpCds[wi] = w.cd;
      this.atkAnim = 14;
      
      // Special attack uses stamina
      const useSpecial = this.stamina >= 30 && (gameRef.current.keys['Space'] || gameRef.current.mClick);
      if (useSpecial) {
        this.stamina -= 30;
        gameRef.current.cam.shake = 15;
      } else {
        gameRef.current.cam.shake = 3;
      }

      if (w.type === 'm') {
        enemies.forEach(e => {
          if (e.dead) return;
          if (Math.hypot(e.x - this.x, e.y - this.y) < w.rng) {
            const dmg = Math.round(w.dmg * (0.8 + Math.random() * .4));
            e.takeDmg(dmg, this.x, this.y);
            spawnHit(e.x, e.y - 15, dmg, '#ffcc44');
            this.special = Math.min(this.maxSpecial, this.special + 14);
          }
        });
        spawnSlash(this.x + this.dir * 28, this.y - 10, this.dir, w.col);
      } else if (w.type === 'r') {
        const g = gameRef.current;
        const a = Math.atan2(g.my + g.cam.y - this.y, g.mx + g.cam.x - this.x);
        g.projs.push({
          x: this.x, y: this.y, vx: Math.cos(a) * 8, vy: Math.sin(a) * 8,
          dmg: Math.round(w.dmg * (0.8 + Math.random() * .4)), rng: w.rng, dist: 0,
          team: 'ott', col: w.col, r: 3, type: 'r'
        });
      } else if (w.type === 'h') {
        this.hp = Math.min(this.maxHp, this.hp + 30);
        spawnFloat(this.x, this.y - 30, 'شفاء +30', '#44cc44');
        gameRef.current.allies.forEach((s: any) => { s.hp = Math.min(s.maxHp, s.hp + 20); });
        spawnPrayer(this.x, this.y);
      } else if (w.type === 's') {
        if (this.char.id === 'sultan') { orderArmy(); }
        else if (this.char.id === 'ninja') {
          this.smokeActive = true; this.smokeT = 90;
          spawnSmoke(this.x, this.y);
        }
      }
    }
    specialAtk(enemies: any[]) {
      if (this.special < this.maxSpecial || this.dead) return;
      this.special = 0; this.atkAnim = 22;
      gameRef.current.cam.shake = 20;
      enemies.forEach(e => {
        if (e.dead) return;
        if (Math.hypot(e.x - this.x, e.y - this.y) < WPNS[this.char.wpns[this.wpIdx]].rng * 1.8) {
          const dmg = Math.round(WPNS[this.char.wpns[this.wpIdx]].dmg * 2.8);
          e.takeDmg(dmg, this.x, this.y);
          spawnHit(e.x, e.y - 20, dmg, '#ff4400', true);
        }
      });
      spawnBigSlash(this.x, this.y, this.dir);
      spawnFloat(this.x, this.y - 50, 'ضربة خاصة!', '#ff4400', true);
    }
    draw(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
      const g = gameRef.current;
      const sx = this.x - cx, sy = this.y - cy;
      const isStealth = g.keys['ShiftLeft'] || g.keys['ShiftRight'] || this.smokeActive;
      
      ctx.save(); ctx.translate(sx, sy);
      
      const hasAllies = g.allies.filter((a: any) => !a.dead).length > 0;
      if (hasAllies && !this.dead) {
        ctx.strokeStyle = '#44ccff'; ctx.lineWidth = 2; ctx.beginPath();
        ctx.arc(0, -20, 35 + Math.sin(g.frm * 0.1) * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(68, 204, 255, 0.1)'; ctx.fill();
      }

      if (isStealth && !this.dead) {
        ctx.globalAlpha = 0.5;
        // Small smoke particles around player
        for (let i = 0; i < 3; i++) {
          const px = Math.sin(g.frm * 0.1 + i) * 20;
          const py = Math.cos(g.frm * 0.1 + i) * 20 - 20;
          ctx.fillStyle = 'rgba(200,200,200,0.3)';
          ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
        }
      }

      if (this.dead) { ctx.globalAlpha = this.deathT / 120; ctx.rotate(Math.PI / 2); }
      if (this.hitAnim > 0 && Math.floor(this.hitAnim / 2) % 2 === 0) ctx.globalAlpha = 0.3;
      if (this.dir < 0) ctx.scale(-1, 1);
      drawCharSprite(ctx, this.char, this.atkAnim, this.hp / this.maxHp, this.wpIdx);
      ctx.restore();
      if (!this.dead) {
        const bw = 56, bh = 7, bx = sx - bw / 2, by = sy - 68;
        ctx.fillStyle = '#1a0000'; ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = this.hp / this.maxHp > .5 ? '#44ee44' : this.hp / this.maxHp > .25 ? '#ffaa00' : '#ff2222';
        ctx.fillRect(bx, by, bw * (this.hp / this.maxHp), bh);
      }
    }
  }

  class Ally extends Entity {
    char: any; hp: number; maxHp: number; spd: number; atk: number; rng: number;
    dir = 1; role: 'attack' | 'defend' | 'wall'; patrolX: number; patrolY: number; atkCd = 0; hitAnim = 0; kbx = 0; kby = 0;
    wpIdx = 0;
    constructor(x: number, y: number, charDef: any, role: 'attack' | 'defend' | 'wall' = 'attack') {
      super(x, y);
      this.char = charDef;
      this.hp = charDef.hp;
      this.maxHp = charDef.hp;
      this.spd = charDef.spd;
      this.atk = charDef.atk;
      this.rng = WPNS[charDef.wpns[0]].rng || 60;
      this.role = role;
      this.patrolX = x;
      this.patrolY = y;
    }
    takeDmg(dmg: number, fx: number, fy: number) {
      if (this.dead) return;
      // Wall units have higher defense
      const actualDmg = this.role === 'wall' ? Math.round(dmg * 0.5) : dmg;
      this.hp -= actualDmg; this.hitAnim = 8;
      spawnBlood(this.x, this.y - 20, 5);
      const d = Math.hypot(this.x - fx, this.y - fy) || 1;
      this.kbx = (this.x - fx) / d * 5; this.kby = (this.y - fy) / d * 5;
      if (this.hp <= 0) { this.hp = 0; this.dead = true; this.deathT = 60; }
    }
    update(enemies: Enemy[]) {
      if (this.dead) { this.deathT--; return; }
      if (this.atkCd > 0) this.atkCd--;
      if (this.hitAnim > 0) this.hitAnim--;
      this.x += this.kbx; this.y += this.kby; this.kbx *= 0.7; this.kby *= 0.7;

      let target: Enemy | null = null;
      let minDist = this.role === 'wall' ? 800 : 600;
      const morale = gameRef.current.allies.filter((a: any) => !a.dead).length / 20;
      if (morale < 0.2 && this.role !== 'wall') minDist *= 0.5;

      enemies.forEach(e => {
        if (e.dead) return;
        const d = Math.hypot(e.x - this.x, e.y - this.y);
        if (d < minDist) { minDist = d; target = e; }
      });

      if (target) {
        const d = minDist;
        const dx = (target.x - this.x) / d, dy = (target.y - this.y) / d;
        this.dir = dx > 0 ? 1 : -1;
        
        // Weapon Switching Logic
        let bestWpIdx = 0;
        let bestWpRng = -1;
        this.char.wpns.forEach((wn: string, idx: number) => {
          const w = WPNS[wn];
          if (w.type === 'h' && this.hp < this.maxHp * 0.5) {
            bestWpIdx = idx; bestWpRng = 999;
          }
          if (w.type === 's' || w.type === 'h') return;
          if (d <= w.rng + 20) {
            if (bestWpRng === -1 || w.dmg > WPNS[this.char.wpns[bestWpIdx]].dmg) {
              bestWpIdx = idx;
              bestWpRng = w.rng;
            }
          }
        });
        if (bestWpRng === -1) {
          this.char.wpns.forEach((wn: string, idx: number) => {
            const w = WPNS[wn];
            if (w.type === 's' || w.type === 'h') return;
            if (bestWpRng === -1 || w.rng > bestWpRng) {
              bestWpIdx = idx;
              bestWpRng = w.rng;
            }
          });
        }
        this.wpIdx = bestWpIdx;
        const w = WPNS[this.char.wpns[this.wpIdx]];
        
        if (this.role !== 'wall') {
          const idealDist = w.type === 'r' ? w.rng * 0.7 : w.rng * 0.6;
          if (d > idealDist) { 
            this.x += dx * this.spd; this.y += dy * this.spd; 
            spawnDust(this.x, this.y);
          }
          else if (w.type === 'r' && d < idealDist * 0.4) { 
            this.x -= dx * this.spd; this.y -= dy * this.spd; 
            spawnDust(this.x, this.y);
          }
        }

        if (this.atkCd === 0 && d <= (this.role === 'wall' ? 600 : w.rng)) {
          this.atkCd = w.cd + 20;
          if (w.type === 'r' || this.role === 'wall') {
            const a = Math.atan2(target.y - this.y, target.x - this.x);
            gameRef.current.projs.push({
              x: this.x, y: this.y, vx: Math.cos(a) * 8, vy: Math.sin(a) * 8,
              dmg: Math.round(this.atk * 0.6), rng: 600, dist: 0, team: 'ott', col: w.col, r: 3, type: 'r'
            });
          } else if (w.type === 'm') { 
            target.takeDmg(Math.round(this.atk * 0.45), this.x, this.y); 
            spawnSlash(this.x + this.dir * 20, this.y, this.dir, w.col); 
          } else if (w.type === 'h') {
            this.hp = Math.min(this.maxHp, this.hp + 20);
            spawnFloat(this.x, this.y - 30, 'شفاء +20', '#44cc44');
            spawnPrayer(this.x, this.y);
          }
        }
      } else {
        if (this.role === 'attack') {
          this.x += this.spd * 0.5;
          if (this.x > 2800) this.x = 2800;
        } else if (this.role === 'defend') {
          const tx = this.patrolX + Math.sin(gameRef.current.frm * 0.02) * 30;
          this.x += (tx - this.x) * 0.05;
        } else {
          this.x += (this.patrolX - this.x) * 0.1;
          this.y += (this.patrolY - this.y) * 0.1;
        }
      }
      this.x = Math.max(20, Math.min(WW - 20, this.x));
      this.y = Math.max(100, Math.min(WH - 50, this.y));
    }
    draw(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
      const sx = this.x - cx, sy = this.y - cy;
      ctx.save(); ctx.translate(sx, sy);
      if (this.dead) ctx.globalAlpha = this.deathT / 60;
      if (this.hitAnim > 0 && Math.floor(this.hitAnim / 2) % 2 === 0) ctx.globalAlpha = 0.3;
      if (this.dir < 0) ctx.scale(-1, 1);
      drawCharSprite(ctx, this.char, this.atkCd > 0 ? 10 : 0, this.hp / this.maxHp, this.wpIdx);
      ctx.restore();
    }
  }

  class Enemy extends Entity {
    char: any; hp: number; maxHp: number; spd: number; atk: number; rng: number;
    dir = 1; role: 'attack' | 'defend' | 'wall'; aiState = 'patrol'; aiT = 0; patrolX: number; patrolY: number; atkCd = 0; hitAnim = 0; kbx = 0; kby = 0;
    wpIdx = 0; isBoss = false;
    constructor(x: number, y: number, charDef: any, role: 'attack' | 'defend' | 'wall' = 'attack') {
      super(x, y);
      this.char = charDef;
      this.hp = charDef.hp;
      this.maxHp = charDef.hp;
      this.spd = charDef.spd;
      this.atk = charDef.atk;
      this.rng = WPNS[charDef.wpns[0]].rng || 60;
      this.role = role;
      this.patrolX = x;
      this.patrolY = y;
    }
    takeDmg(dmg: number, fx: number, fy: number) {
      if (this.dead) return;
      const actualDmg = this.role === 'wall' ? Math.round(dmg * 0.5) : dmg;
      this.hp -= actualDmg; this.hitAnim = 8;
      spawnBlood(this.x, this.y - 20, 5);
      const d = Math.hypot(this.x - fx, this.y - fy) || 1;
      this.kbx = (this.x - fx) / d * 7; this.kby = (this.y - fy) / d * 7;
      if (this.hp <= 0) {
        this.hp = 0; this.dead = true; this.deathT = 60;
        setKills(k => k + 1); setXp(x => x + 30);
        setGold(g => g + 15);
        spawnFloat(this.x, this.y - 25, '+15🪙', '#ffcc44');
      }
    }
    update(target: Player, allies: Ally[]) {
      if (this.dead) { this.deathT--; return; }
      if (this.atkCd > 0) this.atkCd--;
      if (this.hitAnim > 0) this.hitAnim--;
      this.x += this.kbx; this.y += this.kby; this.kbx *= 0.7; this.kby *= 0.7;
      
      let currentTarget: any = target;
      let distToPlayer = Math.hypot(target.x - this.x, target.y - this.y);
      
      // Stealth logic: player is harder to detect if moving slowly or using ninja smoke
      const isStealth = gameRef.current.keys['ShiftLeft'] || gameRef.current.keys['ShiftRight'] || target.smokeActive;
      const detectionRange = isStealth ? 150 : 600; // Increased range
      
      let minDist = distToPlayer;
      if (target.dead || (isStealth && distToPlayer > detectionRange)) minDist = 9999;

      allies.forEach(a => {
        if (a.dead) return;
        const d = Math.hypot(a.x - this.x, a.y - this.y);
        if (d < minDist) { minDist = d; currentTarget = a; }
      });

      const d = minDist;
      
      // Weapon Switching Logic
      let bestWpIdx = 0;
      let bestWpRng = -1;
      this.char.wpns.forEach((wn: string, idx: number) => {
        const w = WPNS[wn];
        if (w.type === 's' || w.type === 'h') return;
        // Prefer ranged if target is far, melee if close
        if (d <= w.rng + 20) {
          if (bestWpRng === -1 || w.dmg > WPNS[this.char.wpns[bestWpIdx]].dmg) {
            bestWpIdx = idx;
            bestWpRng = w.rng;
          }
        }
      });
      // If no weapon in range, pick longest range weapon to close in or fire from afar
      if (bestWpRng === -1) {
        this.char.wpns.forEach((wn: string, idx: number) => {
          const w = WPNS[wn];
          if (w.type === 's' || w.type === 'h') return;
          if (bestWpRng === -1 || w.rng > bestWpRng) {
            bestWpIdx = idx;
            bestWpRng = w.rng;
          }
        });
      }
      this.wpIdx = bestWpIdx;
      const w = WPNS[this.char.wpns[this.wpIdx]];

      if (d < (this.role === 'wall' ? 800 : 600)) {
        const dx = (currentTarget.x - this.x) / d || 0, dy = (currentTarget.y - this.y) / d || 0;
        this.dir = dx > 0 ? 1 : -1;
        
        if (this.role !== 'wall') {
          const idealDist = w.type === 'r' ? w.rng * 0.7 : w.rng * 0.6;
          if (d > idealDist) { 
            this.x += dx * this.spd; this.y += dy * this.spd; 
            spawnDust(this.x, this.y);
          }
          else if (w.type === 'r' && d < idealDist * 0.4) { 
            this.x -= dx * this.spd; this.y -= dy * this.spd; 
            spawnDust(this.x, this.y);
          }
        }

        if (this.atkCd === 0 && d <= (this.role === 'wall' ? 600 : w.rng)) {
          this.atkCd = w.cd + 25;
          if (w.type === 'r' || this.role === 'wall') {
            const a = Math.atan2(currentTarget.y - this.y, currentTarget.x - this.x);
            gameRef.current.projs.push({
              x: this.x, y: this.y, vx: Math.cos(a) * 7, vy: Math.sin(a) * 7,
              dmg: Math.round(this.atk * 0.45), rng: 600, dist: 0, team: 'crus', col: w.col, r: 3, type: 'r'
            });
          } else if (w.type === 'm') { 
            currentTarget.takeDmg(Math.round(this.atk * 0.4), this.x, this.y); 
            spawnSlash(this.x + this.dir * 20, this.y, this.dir, w.col);
          }
        }
      } else {
        if (this.role === 'attack') {
          this.x -= this.spd * 0.5;
          if (this.x < 400) this.x = 400;
        } else if (this.role === 'defend') {
          const tx = this.patrolX + (Math.sin(gameRef.current.frm * .01) * 80);
          this.x += (tx - this.x) * .02;
        } else {
          this.x += (this.patrolX - this.x) * 0.1;
          this.y += (this.patrolY - this.y) * 0.1;
        }
      }
      if (this.role !== 'wall') {
        this.x = Math.max(20, Math.min(WW - 20, this.x));
        this.y = Math.max(100, Math.min(WH - 50, this.y));
      }
    }
    draw(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
      const sx = this.x - cx, sy = this.y - cy;
      const g = gameRef.current;
      const distToPlayer = Math.hypot(g.player.x - this.x, g.player.y - this.y);
      const isStealth = g.keys['ShiftLeft'] || g.keys['ShiftRight'] || g.player.smokeActive;

      // Intel logic: if player is close and stealthy, show enemy "news"
      if (isStealth && distToPlayer < 120 && !this.dead) {
        ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.beginPath(); ctx.roundRect(sx - 70, sy - 95, 140, 24, 6); ctx.fill();
        ctx.strokeStyle = '#ffcc44'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#ffcc44'; ctx.font = 'bold 11px Tajawal'; ctx.textAlign = 'center';
        const news = this.role === 'attack' ? 'يخططون للهجوم المباغت!' : this.role === 'defend' ? 'الحراسة مشددة هنا..' : 'لن يمر أحد من هذا السور!';
        ctx.fillText('خبر: ' + news, sx, sy - 78);
      }

      ctx.save(); ctx.translate(sx, sy);
      if (this.dead) ctx.globalAlpha = this.deathT / 60;
      if (this.hitAnim > 0 && Math.floor(this.hitAnim / 2) % 2 === 0) ctx.globalAlpha = 0.3;
      if (this.dir < 0) ctx.scale(-1, 1);
      drawCharSprite(ctx, this.char, this.atkCd > 0 ? 10 : 0, this.hp / this.maxHp, this.wpIdx);
      ctx.restore();
    }
  }

  class Boss extends Enemy {
    constructor(x: number, y: number, charDef: any) {
      super(x, y, charDef, 'defend');
      this.isBoss = true;
      this.hp = 1200;
      this.maxHp = 1200;
      this.atk = 110;
      this.spd = 1.8;
    }
    takeDmg(dmg: number, fx: number, fy: number) {
      const g = gameRef.current;
      const minions = g.enemies.filter((e: any) => !e.dead && !e.isBoss);
      if (minions.length > 0) {
        spawnFloat(this.x, this.y - 40, 'درع القائد نشط! اقتل الجنود أولاً', '#ff4444', true);
        return;
      }
      super.takeDmg(dmg, fx, fy);
      if (this.dead) {
        setTimeout(() => setGameState('win'), 2000);
      }
    }
    draw(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
      const sx = this.x - cx, sy = this.y - cy;
      ctx.save(); ctx.translate(sx, sy);
      if (this.dead) ctx.globalAlpha = this.deathT / 60;
      if (this.hitAnim > 0 && Math.floor(this.hitAnim / 2) % 2 === 0) ctx.globalAlpha = 0.3;
      if (this.dir < 0) ctx.scale(-1, 1);
      drawNPCSprite(ctx, 'grandmaster', '#5a2a2a', Math.sin(gameRef.current.frm * 0.05) * 2);
      ctx.restore();
      if (!this.dead) {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(sx - 50, sy - 70, 100, 8);
        ctx.fillStyle = '#ff4444'; ctx.fillRect(sx - 50, sy - 70, 100 * (this.hp / this.maxHp), 8);
        ctx.strokeStyle = '#ffcc44'; ctx.lineWidth = 1; ctx.strokeRect(sx - 50, sy - 70, 100, 8);
      }
    }
  }

  class Horse extends Entity {
    dir = 1;
    update() {
      const g = gameRef.current;
      const d = Math.hypot(g.player.x - this.x, g.player.y - this.y);
      if (d < 50 && g.keys['KeyE'] && !g.player.onHorse) {
        g.player.onHorse = true;
      }
      if (g.player.onHorse) {
        const oldX = this.x, oldY = this.y;
        this.x = g.player.x; this.y = g.player.y; this.dir = g.player.dir;
        if (Math.abs(this.x - oldX) > 1 || Math.abs(this.y - oldY) > 1) {
          spawnDust(this.x, this.y);
        }
      }
    }
    draw(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
      const sx = this.x - cx, sy = this.y - cy;
      ctx.save(); ctx.translate(sx, sy);
      if (this.dir < 0) ctx.scale(-1, 1);
      // Horse body
      ctx.fillStyle = '#8B4513'; ctx.fillRect(-20, -10, 40, 20);
      ctx.fillStyle = '#5D2E0A'; ctx.fillRect(10, -25, 15, 20); // Neck
      ctx.fillStyle = '#8B4513'; ctx.fillRect(15, -30, 12, 10); // Head
      // Legs
      ctx.fillStyle = '#5D2E0A';
      const legY = Math.sin(gameRef.current.frm * 0.2) * 5;
      ctx.fillRect(-15, 10, 6, 15 + (this.dir > 0 ? legY : -legY));
      ctx.fillRect(5, 10, 6, 15 + (this.dir > 0 ? -legY : legY));
      ctx.restore();
    }
  }



  // --- Drawing Helpers ---
  const drawCharSprite = (c: CanvasRenderingContext2D, ch: any, atk: number, hpPercent = 1, wpIdx = 0) => {
    const a = ch.acc, b = ch.col;
    // Dynamic Shadow
    const g = gameRef.current;
    const shadowSize = 16 + Math.sin(g.frm * 0.05) * 2;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 28, shadowSize, 6, 0, 0, Math.PI * 2); c.fill();
    
    if (hpPercent < 0.3) {
      c.rotate(Math.sin(g.frm * 0.1) * 0.1); // Wounded tilt
      // Limp animation
      c.translate(0, Math.abs(Math.sin(g.frm * 0.05)) * 4);
    }

    c.fillStyle = b; c.fillRect(-9, 8, 8, 20); c.fillRect(1, 8, 8, 20);
    c.fillStyle = b; c.fillRect(-11, -22, 22, 32);
    c.fillStyle = a; c.fillRect(-11, -22, 4, 32); c.fillRect(8, -22, 3, 32);
    c.save(); c.translate(12, -12); c.rotate(atk > 0 ? -Math.PI / 3 : 0);
    const wpnName = ch.wpns[wpIdx] || ch.wpns[0];
    drawWeaponIcon(c, WPNS[wpnName].col, wpnName);
    c.restore();
    c.fillStyle = '#f0c89a'; c.beginPath(); c.arc(0, -32, 13, 0, Math.PI * 2); c.fill();
    drawHeadgear(c, ch.id, a, b);
  };

  const drawWeaponIcon = (c: CanvasRenderingContext2D, col: string, type: string) => {
    c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 2;
    if (type.includes('sword') || type === 'dagger') { 
      c.fillRect(-2, -26, 4, 20); c.fillRect(-6, -6, 12, 4); 
    } else if (type === 'bow') { 
      c.beginPath(); c.arc(0, 0, 12, -.8, .8); c.stroke(); 
      c.fillRect(-1, -14, 2, 28);
    } else if (type === 'staff') {
      c.fillRect(-2, -30, 4, 34); c.fillStyle = 'cyan'; c.beginPath(); c.arc(0, -32, 6, 0, Math.PI * 2); c.fill();
    } else if (type === 'axe') {
      c.fillRect(-2, -26, 4, 30); c.beginPath(); c.moveTo(2, -26); c.lineTo(12, -34); c.lineTo(12, -18); c.fill();
    } else { 
      c.fillRect(-2, -20, 4, 24); 
    }
  };

  const drawHeadgear = (c: CanvasRenderingContext2D, id: string, acc: string, base: string) => {
    if (id === 'sultan') { 
      c.fillStyle = 'white'; c.beginPath(); c.ellipse(0, -42, 16, 10, 0, 0, Math.PI * 2); c.fill(); 
      c.fillStyle = 'gold'; c.fillRect(-2, -48, 4, 12);
    } else if (id === 'warrior' || id === 'knight') {
      c.fillStyle = '#777'; c.beginPath(); c.arc(0, -38, 14, Math.PI, 0); c.fill();
      c.fillStyle = '#999'; c.fillRect(-2, -50, 4, 12);
    } else if (id === 'ninja') {
      c.fillStyle = '#222'; c.fillRect(-14, -44, 28, 12);
      c.fillStyle = '#444'; c.fillRect(-14, -36, 28, 4);
    } else if (id === 'wizard') {
      c.fillStyle = '#444'; c.beginPath(); c.moveTo(-18, -38); c.lineTo(0, -60); c.lineTo(18, -38); c.fill();
    } else if (id === 'archer') {
      c.fillStyle = base; c.fillRect(-12, -46, 24, 10);
      c.fillStyle = acc; c.fillRect(-2, -48, 4, 12);
    } else if (id === 'sheikh') {
      c.fillStyle = 'white'; c.beginPath(); c.ellipse(0, -42, 14, 8, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#228B22'; c.fillRect(-2, -44, 4, 10);
    } else {
      c.fillStyle = base; c.fillRect(-12, -46, 24, 10);
    }
  };

  const spawnHit = (x: number, y: number, dmg: number, col: string, big = false) => {
    const g = gameRef.current;
    if (big) {
      g.cam.shake = 15;
      g.hitStop = 5;
    } else {
      g.hitStop = 2;
    }
    for (let i = 0; i < (big ? 14 : 7); i++) {
      g.parts.push({
        x, y, vx: (Math.random() - .5) * (big ? 10 : 6), vy: (-Math.random() * 5 - 1) * (big ? 2 : 1),
        life: big ? 30 : 18, maxLife: big ? 30 : 18, r: big ? 4.5 : 2.5, col
      });
    }
    g.floats.push({ x, y, val: String(dmg), life: 42, maxLife: 42, col, big });
    if (big) g.cam.shake = 15;
  };

  const spawnBlood = (x: number, y: number, count: number) => {
    const g = gameRef.current;
    for (let i = 0; i < count; i++) {
      g.parts.push({
        x, y, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3 - 1,
        life: 20 + Math.random() * 20, maxLife: 40, r: 2 + Math.random() * 3, col: '#aa0000', blood: true
      });
    }
    // Blood stain on ground
    g.parts.push({
      x, y: y + 25, vx: 0, vy: 0, life: 600, maxLife: 600, r: 10 + Math.random() * 10, col: 'rgba(120,0,0,0.4)', stain: true
    });
  };

  const spawnDust = (x: number, y: number) => {
    const g = gameRef.current;
    if (g.frm % 5 !== 0) return;
    g.parts.push({
      x, y: y + 25, vx: (Math.random() - 0.5) * 1, vy: -Math.random() * 0.5,
      life: 20, maxLife: 20, r: 3 + Math.random() * 4, col: 'rgba(200,180,150,0.3)', smoke: true
    });
  };

  const spawnBird = () => {
    const g = gameRef.current;
    if (Math.random() > 0.005) return;
    const side = Math.random() > 0.5 ? 1 : -1;
    g.parts.push({
      x: side > 0 ? -50 : WW + 50, y: Math.random() * 200,
      vx: side * (1 + Math.random() * 2), vy: (Math.random() - 0.5) * 0.5,
      life: 1000, maxLife: 1000, r: 2, col: '#222', bird: true
    });
  };

  const spawnFloat = (x: number, y: number, txt: string, col: string, big = false) => {
    gameRef.current.floats.push({ x, y, val: txt, life: 48, maxLife: 48, col, big });
  };

  const spawnSlash = (x: number, y: number, dir: number, col: string) => {
    gameRef.current.parts.push({ x, y, vx: dir * 4, vy: -2, life: 8, maxLife: 8, r: 22, col, slash: true, dir });
    // Trail
    for (let i = 0; i < 5; i++) {
      gameRef.current.parts.push({ x: x - dir * i * 5, y, vx: 0, vy: 0, life: 5, maxLife: 5, r: 18 - i * 3, col: 'rgba(255,255,255,0.2)', slash: true, dir });
    }
  };

  const spawnBigSlash = (x: number, y: number, dir: number) => {
    for (let i = 0; i < 3; i++) {
      gameRef.current.parts.push({ x, y: y - i * 15, vx: dir * 5, vy: -2 - i, life: 12, maxLife: 12, r: 30 + i * 8, col: '#ff6600', slash: true, dir });
    }
  };

  const spawnSmoke = (x: number, y: number) => {
    for (let i = 0; i < 20; i++) {
      gameRef.current.parts.push({ x, y, vx: (Math.random() - .5) * 6, vy: -Math.random() * 4 - 1, life: 50, maxLife: 50, r: 14 + Math.random() * 10, col: '#aaaaaa', smoke: true });
    }
  };

  const spawnPrayer = (x: number, y: number) => {
    for (let i = 0; i < 12; i++) {
      gameRef.current.parts.push({ x, y, vx: Math.cos(i / 12 * Math.PI * 2) * 3, vy: Math.sin(i / 12 * Math.PI * 2) * 3 - 2, life: 35, maxLife: 35, r: 6, col: '#44cc44' });
    }
  };

  const drawParticles = (ctx: CanvasRenderingContext2D, cx: number, cy: number) => {
    const g = gameRef.current;
    g.parts.forEach((p: any) => {
      ctx.globalAlpha = p.life / p.maxLife;
      if (p.slash) {
        ctx.strokeStyle = p.col; ctx.lineWidth = p.r * .15;
        ctx.beginPath(); ctx.arc(p.x - cx, p.y - cy, p.r, -Math.PI / 4, Math.PI / 4); ctx.stroke();
      } else {
        ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x - cx, p.y - cy, p.r * (p.life / p.maxLife), 0, Math.PI * 2); ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
    g.projs.forEach((p: any) => {
      ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x - cx, p.y - cy, p.r || 3, 0, Math.PI * 2); ctx.fill();
    });
    g.floats.forEach((f: any) => {
      ctx.globalAlpha = f.life / f.maxLife;
      ctx.fillStyle = f.col; ctx.font = `${f.big ? 'bold 16px' : 'bold 13px'} Tajawal`; ctx.textAlign = 'center';
      ctx.fillText(f.val, f.x - cx, f.y - 40 * (1 - f.life / f.maxLife) - cy);
    });
    ctx.globalAlpha = 1;
  };

  const drawWorld = (ctx: CanvasRenderingContext2D, dayT: number, cx: number, cy: number) => {
    const g = gameRef.current;
    const sky = skyColor(dayT);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH);

    // Clouds
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    g.clouds.forEach((c: any) => {
      const sx = c.x - cx * 0.5; // Parallax
      if (sx > -c.w && sx < VW) {
        ctx.beginPath(); ctx.ellipse(sx, c.y, c.w, c.w * 0.4, 0, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Ground
    ctx.fillStyle = '#c8a060'; ctx.fillRect(-cx, 100 - cy, 1400, WH - 100);
    ctx.fillStyle = '#9b7040'; ctx.fillRect(400 - cx, 100 - cy, 1200, WH - 100);
    ctx.fillStyle = '#9a9a8a'; ctx.fillRect(1600 - cx, 100 - cy, WW, WH - 100);

    // Grass Tufts
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    for (let i = 0; i < 150; i++) {
      const gx = (i * 12345) % WW, gy = (i * 54321) % (WH - 100) + 100;
      if (gx > cx - 50 && gx < cx + VW + 50 && gy > cy - 50 && gy < cy + VH + 50) {
        ctx.fillRect(gx - cx, gy - cy, 2, 4);
      }
    }

    // Ottoman Castle (Left)
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(0 - cx, 100 - cy, 450, 400); // Main wall
    ctx.fillStyle = '#666'; 
    ctx.fillRect(0 - cx, 90 - cy, 450, 15); // Platform for wall units
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = '#333';
      ctx.fillRect(i * 80 - cx, 60 - cy, 40, 30); // Battlements
    }
    ctx.fillStyle = '#222';
    ctx.fillRect(180 - cx, 300 - cy, 100, 150); // Gate
    ctx.fillStyle = '#ffcc44'; ctx.font = 'bold 22px Cinzel'; ctx.textAlign = 'center';
    ctx.fillText('القلعة العثمانية', 225 - cx, 160 - cy);

    // Torches
    if (dayT > 0.5) {
      ctx.fillStyle = '#ff6600';
      for (let i = 0; i < 3; i++) {
        const tx = 100 + i * 120 - cx, ty = 250 - cy;
        ctx.beginPath(); ctx.arc(tx, ty, 5 + Math.sin(g.frm * 0.2) * 2, 0, Math.PI * 2); ctx.fill();
        // Light
        const grad = ctx.createRadialGradient(tx, ty, 0, tx, ty, 60);
        grad.addColorStop(0, 'rgba(255,150,0,0.3)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad; ctx.fillRect(tx - 60, ty - 60, 120, 120);
      }
    }

    // Enemy Fortress (Right)
    ctx.fillStyle = '#5a2a2a';
    ctx.fillRect(2550 - cx, 100 - cy, 450, 400); // Main wall
    ctx.fillStyle = '#7a3a3a';
    ctx.fillRect(2550 - cx, 90 - cy, 450, 15); // Platform
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = '#4a1a1a';
      ctx.fillRect(2550 + i * 80 - cx, 60 - cy, 40, 30); // Battlements
    }
    ctx.fillStyle = '#222';
    ctx.fillRect(2725 - cx, 300 - cy, 100, 150); // Gate
    ctx.fillStyle = '#ff4444'; ctx.font = 'bold 22px Cinzel'; ctx.textAlign = 'center';
    ctx.fillText('حصن الأعداء', 2775 - cx, 160 - cy);

    // Torches
    if (dayT > 0.5) {
      ctx.fillStyle = '#ff6600';
      for (let i = 0; i < 3; i++) {
        const tx = 2650 + i * 120 - cx, ty = 250 - cy;
        ctx.beginPath(); ctx.arc(tx, ty, 5 + Math.sin(g.frm * 0.2) * 2, 0, Math.PI * 2); ctx.fill();
        // Light
        const grad = ctx.createRadialGradient(tx, ty, 0, tx, ty, 60);
        grad.addColorStop(0, 'rgba(255,150,0,0.3)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad; ctx.fillRect(tx - 60, ty - 60, 120, 120);
      }
    }

    // Zones / Doors
    ZONES.forEach(z => {
      const sx = z.wx - cx, sy = z.wy - cy;
      ctx.fillStyle = 'rgba(255,204,68,0.2)';
      ctx.fillRect(sx, sy, z.ww, z.wh);
      ctx.fillStyle = '#ffcc44';
      ctx.font = 'bold 10px Tajawal';
      ctx.textAlign = 'center';
      ctx.fillText(z.label, sx + z.ww / 2, sy - 5);
    });
  };

  const drawRoomInterior = (ctx: CanvasRenderingContext2D, room: string, cx: number, cy: number) => {
    const r = ROOMS[room];
    ctx.fillStyle = '#1a1008'; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = r.floor; ctx.fillRect(r.ox - cx, r.oy - cy, r.rw, r.rh);
    
    // Exit prompt
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(10, VH - 40, 150, 30);
    ctx.fillStyle = '#ffcc44'; ctx.font = 'bold 14px Tajawal'; ctx.textAlign = 'left';
    ctx.fillText('اضغط E للخروج', 20, VH - 20);
  };

  const drawHUD = (ctx: CanvasRenderingContext2D) => {
    const g = gameRef.current;
    if (!g.player) return;
    ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(10, 10, 220, 68);
    ctx.fillStyle = '#ffcc44'; ctx.font = 'bold 12px Tajawal'; ctx.textAlign = 'right';
    ctx.fillText(chosenChar.name + ' - ' + chosenChar.role, 225, 28);
    ctx.fillStyle = '#220000'; ctx.fillRect(10, 32, 210, 12);
    ctx.fillStyle = '#44ee44'; ctx.fillRect(10, 32, 210 * (g.player.hp / g.player.maxHp), 12);

    // Stamina Bar
    ctx.fillStyle = '#001122'; ctx.fillRect(10, 48, 210, 6);
    ctx.fillStyle = '#4488ff'; ctx.fillRect(10, 48, 210 * (g.player.stamina / g.player.maxStamina), 6);

    const boss = g.enemies.find((e: any) => e.isBoss && !e.dead);
    if (boss) {
      const dist = Math.hypot(g.player.x - boss.x, g.player.y - boss.y);
      if (dist < 1200) {
        ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(VW / 2 - 200, 20, 400, 40);
        ctx.fillStyle = '#ff4444'; ctx.font = 'bold 16px Cinzel'; ctx.textAlign = 'center';
        ctx.fillText('قائد الصليبيين - Grandmaster', VW / 2, 38);
        ctx.fillStyle = '#220000'; ctx.fillRect(VW / 2 - 180, 45, 360, 10);
        ctx.fillStyle = '#ff4444'; ctx.fillRect(VW / 2 - 180, 45, 360 * (boss.hp / boss.maxHp), 10);
        ctx.strokeStyle = '#ffcc44'; ctx.lineWidth = 1; ctx.strokeRect(VW / 2 - 180, 45, 360, 10);
      }
    }

    drawMinimap(ctx);
  };

  const drawMinimap = (ctx: CanvasRenderingContext2D) => {
    const g = gameRef.current;
    if (!g.player || g.room) return;

    const mw = 180, mh = 50;
    const mx = VW - mw - 20, my = 20;

    // Background
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 8); ctx.fill();
    ctx.strokeStyle = '#ffcc44';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Scale
    const sx = mw / WW;
    const sy = mh / WH;

    // Allies
    ctx.fillStyle = '#44ee44';
    g.allies.forEach((a: any) => {
      if (!a.dead) ctx.fillRect(mx + a.x * sx - 1, my + a.y * sy - 1, 2, 2);
    });

    // Enemies
    ctx.fillStyle = '#ff4444';
    g.enemies.forEach((e: any) => {
      if (!e.dead) ctx.fillRect(mx + e.x * sx - 1, my + e.y * sy - 1, 2, 2);
    });

    // Player
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mx + g.player.x * sx - 2, my + g.player.y * sy - 2, 4, 4);

    // Label
    ctx.fillStyle = '#ffcc44';
    ctx.font = 'bold 11px Tajawal';
    ctx.textAlign = 'center';
    ctx.fillText('الخريدة (خريطة الميدان)', mx + mw / 2, my + mh + 15);
  };

  const drawCharSelect = (ctx: CanvasRenderingContext2D) => {
    const g = gameRef.current;
    ctx.fillStyle = '#050402'; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = '#ffcc44'; ctx.font = 'bold 28px Cinzel'; ctx.textAlign = 'center';
    ctx.fillText('اختر شخصيتك', VW / 2, 42);

    const cols = 5;
    const cw = 162, ch = 115, gx = 8, gy = 8;
    const startX = (VW - (cols * cw + (cols - 1) * gx)) / 2;
    const startY = 82;

    CHARS.forEach((ch2, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const x = startX + col * (cw + gx), y = startY + row * (ch + gy);
      const hover = g.mx >= x && g.mx <= x + cw && g.my >= y && g.my <= y + ch;

      ctx.fillStyle = hover ? '#2a1a0a' : '#1a1008';
      ctx.strokeStyle = hover ? '#ffcc44' : '#3a2a14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, cw, ch, 8);
      ctx.fill();
      ctx.stroke();

      // Mini sprite
      ctx.save(); ctx.translate(x + 32, y + 72);
      drawCharSprite(ctx, ch2, 0);
      ctx.restore();

      ctx.fillStyle = '#ffcc44'; ctx.font = 'bold 14px Tajawal'; ctx.textAlign = 'left';
      ctx.fillText(ch2.name, x + 60, y + 28);
      ctx.fillStyle = '#aaa'; ctx.font = '11px Tajawal';
      ctx.fillText(ch2.role, x + 60, y + 44);

      // Stats
      ctx.fillStyle = '#666'; ctx.fillRect(x + 60, y + 58, 80, 4);
      ctx.fillStyle = '#44ee44'; ctx.fillRect(x + 60, y + 58, 80 * (ch2.hp / 150), 4);
      ctx.fillStyle = '#ff4444'; ctx.fillRect(x + 60, y + 66, 80 * (ch2.atk / 100), 4);
    });
  };

  const drawWin = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = '#ffcc44'; ctx.font = 'bold 48px Cinzel'; ctx.textAlign = 'center';
    ctx.fillText('النصر العظيم!', VW / 2, 220);
    ctx.fillStyle = '#fff'; ctx.font = '20px Tajawal';
    ctx.fillText('لقد سقط قائد الأعداء وتحررت البلاد!', VW / 2, 280);
    ctx.fillText('انقر للعودة للقائمة', VW / 2, 340);
  };

  const drawGameOver = (ctx: CanvasRenderingContext2D) => {
    const g = gameRef.current;
    ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.fillRect(0, 0, VW, VH);
    
    // Grayscale effect on the background
    ctx.save();
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, VW, VH);
    ctx.restore();

    ctx.fillStyle = '#ff2222'; ctx.font = 'bold 48px Cinzel'; ctx.textAlign = 'center';
    ctx.fillText('سقط البطل!', VW / 2, 220);
    ctx.fillStyle = '#fff'; ctx.font = '20px Tajawal';
    ctx.fillText('انقر للعودة للقائمة', VW / 2, 280);
  };

  const startGame = (ch: any) => {
    setGameState('game');
    setChosenChar(ch);
    const g = gameRef.current;
    g.player = new Player(ch, 240, 350);
    g.horse = new Horse(300, 350);
    g.enemies = [];
    g.allies = [];
    
    // Spawn Hero Allies (the other 9 characters)
    const otherChars = CHARS.filter(c => c.id !== ch.id);
    const heroWallCount = 2;
    const heroMobileCount = otherChars.length - heroWallCount;
    const heroAttackCount = Math.floor(heroMobileCount * (attackPercent / 100));

    otherChars.forEach((cDef, i) => {
      let role: 'attack' | 'defend' | 'wall' = 'defend';
      if (i < heroWallCount) role = 'wall';
      else if (i < heroWallCount + heroAttackCount) role = 'attack';
      
      let x = 400 + Math.random() * 200;
      let y = 150 + Math.random() * 400;
      if (role === 'defend') x = 150 + Math.random() * 150;
      if (role === 'wall') { x = 50 + Math.random() * 350; y = 80; }
      g.allies.push(new Ally(x, y, cDef, role));
    });

    // Spawn Generic Allies
    const totalGeneric = 25;
    const genWallCount = 7;
    const genMobileCount = totalGeneric - genWallCount;
    const genAttackCount = Math.floor(genMobileCount * (attackPercent / 100));

    for (let i = 0; i < totalGeneric; i++) {
      const janissaryDef = CHARS.find(c => c.id === 'warrior') || CHARS[0];
      let role: 'attack' | 'defend' | 'wall' = 'defend';
      if (i < genWallCount) role = 'wall';
      else if (i < genWallCount + genAttackCount) role = 'attack';

      let x = 300 + Math.random() * 400;
      let y = 150 + Math.random() * 400;
      if (role === 'defend') x = 100 + Math.random() * 200;
      if (role === 'wall') { x = 20 + Math.random() * 400; y = 80; }
      g.allies.push(new Ally(x, y, janissaryDef, role));
    }

    // Spawn Hero Enemies
    for (let i = 0; i < 15; i++) {
      const randomChar = CHARS[Math.floor(Math.random() * CHARS.length)];
      const role = i < 7 ? 'attack' : i < 11 ? 'defend' : 'wall';
      let x = 2200 + Math.random() * 400;
      let y = 150 + Math.random() * 450;
      if (role === 'defend') x = 2700 + Math.random() * 200;
      if (role === 'wall') { x = 2600 + Math.random() * 350; y = 80; }
      g.enemies.push(new Enemy(x, y, randomChar, role));
    }

    // Spawn Generic Enemies
    for (let i = 0; i < 35; i++) {
      const soldierDef = CHARS.find(c => c.id === 'warrior') || CHARS[0];
      const role = i < 20 ? 'attack' : i < 28 ? 'defend' : 'wall';
      let x = 2000 + Math.random() * 1000;
      let y = 150 + Math.random() * 450;
      if (role === 'defend') x = 2600 + Math.random() * 300;
      if (role === 'wall') { x = 2580 + Math.random() * 400; y = 80; }
      g.enemies.push(new Enemy(x, y, soldierDef, role));
    }

    // Spawn Boss (Grandmaster)
    const bossDef = CHARS.find(c => c.id === 'knight') || CHARS[0];
    g.enemies.push(new Boss(2775, 350, bossDef));

    g.npcs = [
      { x: 220, y: 260, type: 'sultan', name: 'السلطان العثماني' },
      { x: 535, y: 320, type: 'sheikh', name: 'الشيخ' },
    ];
  };

  const drawNPCSprite = (c: CanvasRenderingContext2D, type: string, col: string, bob: number) => {
    c.save(); c.translate(0, bob);
    if (type === 'sultan') {
      c.fillStyle = col; c.fillRect(-9, 8, 8, 20); c.fillRect(1, 8, 8, 20);
      c.fillStyle = '#8B0000'; c.fillRect(-13, -26, 26, 36);
      c.fillStyle = '#cc9900'; c.fillRect(-13, -26, 4, 36); c.fillRect(10, -26, 3, 36);
      c.fillStyle = '#f5c5a0'; c.beginPath(); c.arc(0, -34, 13, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2a1200'; c.beginPath(); c.arc(0, -26, 7, .1, Math.PI - .1); c.fill();
      c.fillStyle = 'white'; c.beginPath(); c.ellipse(0, -42, 15, 9, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#cc9900'; c.fillRect(-15, -40, 30, 7); c.beginPath(); c.arc(0, -40, 4, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ff4444'; c.beginPath(); c.arc(0, -40, 2, 0, Math.PI * 2); c.fill();
    } else if (type === 'sheikh') {
      c.fillStyle = '#f0f0f0'; c.fillRect(-10, 8, 9, 22); c.fillRect(1, 8, 9, 22);
      c.fillStyle = '#f0f0f0'; c.beginPath(); c.moveTo(-13, -28); c.lineTo(-18, 32); c.lineTo(18, 32); c.lineTo(13, -28); c.closePath(); c.fill();
      c.fillStyle = '#8B6914'; c.fillRect(-13, -28, 5, 60); c.fillRect(9, -28, 4, 60);
      c.fillStyle = '#f5c5a0'; c.beginPath(); c.arc(0, -36, 14, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'white'; c.beginPath(); c.arc(0, -26, 8, .05, Math.PI - .05); c.fill();
      c.fillStyle = 'white'; c.beginPath(); c.ellipse(0, -44, 15, 9, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#111'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, -44, 10, 5, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = 'white'; c.fillRect(-5, -44, 10, 0);
      c.fillRect(-13, -42, 30, 8); c.fillStyle = 'white'; c.fillRect(-13, -44, 6, 18); c.fillRect(7, -44, 6, 18);
    } else if (type === 'grandmaster') {
      c.fillStyle = '#333'; c.fillRect(-9, 8, 8, 20); c.fillRect(1, 8, 8, 20);
      c.fillStyle = '#5a2a2a'; c.fillRect(-12, -24, 24, 34);
      c.fillStyle = '#ddd'; c.fillRect(-12, -24, 4, 34); c.fillRect(9, -24, 3, 34);
      c.fillStyle = '#f5c5a0'; c.beginPath(); c.arc(0, -32, 13, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#444'; c.beginPath(); c.arc(0, -38, 15, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#ddd'; c.beginPath(); c.moveTo(-15, -38); c.lineTo(0, -55); c.lineTo(15, -38); c.closePath(); c.fill();
      c.fillStyle = '#aa0000'; c.beginPath(); c.arc(0, -45, 3, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  };

  const orderArmy = () => {
    setSultanOrder('هجوم عام!');
  };

  const applyArmyOrders = (percent: number) => {
    const g = gameRef.current;
    if (!g.allies) return;
    const mobileAllies = g.allies.filter((a: any) => a.role !== 'wall');
    const attackCount = Math.floor(mobileAllies.length * (percent / 100));
    
    mobileAllies.forEach((a: any, i: number) => {
      a.role = i < attackCount ? 'attack' : 'defend';
    });
    setSultanOrder(percent === 100 ? 'هجوم شامل!' : percent === 0 ? 'دفاع مستميت!' : `توزيع: ${percent}% هجوم`);
  };

  const buySoldier = (charId: string) => {
    const charDef = CHARS.find(c => c.id === charId);
    if (!charDef) return;
    
    const costs: Record<string, number> = {
      warrior: 50,
      knight: 80,
      ninja: 100,
      wizard: 120,
      pirate: 90,
      robot: 110,
      prince: 150,
      princess: 130
    };
    
    const cost = costs[charId] || 50;
    
    if (gold < cost) {
      setDialog(d => d ? { ...d, body: 'ليس لديك ما يكفي من الذهب يا بني!' } : null);
      return;
    }
    
    setGold(g => g - cost);
    const g = gameRef.current;
    // Spawn near the sultan
    const x = 200 + Math.random() * 100;
    const y = 250 + Math.random() * 100;
    g.allies.push(new Ally(x, y, charDef, 'defend'));
    spawnFloat(x, y - 30, `-${cost}🪙`, '#ff4444');
    setDialog(d => d ? { ...d, body: `تم تجنيد ${charDef.name} بنجاح!` } : null);
  };

  const applyEnemyOrders = (percent: number) => {
    const g = gameRef.current;
    if (!g.enemies) return;
    const mobileEnemies = g.enemies.filter((e: any) => e.role !== 'wall');
    const attackCount = Math.floor(mobileEnemies.length * (percent / 100));
    
    mobileEnemies.forEach((e: any, i: number) => {
      e.role = i < attackCount ? 'attack' : 'defend';
    });
    setEnemyOrder(percent === 100 ? 'هجوم صليبي شامل!' : percent === 0 ? 'تراجع للدفاع!' : `توزيع الأعداء: ${percent}% هجوم`);
  };

  const handleInteraction = () => {
    const g = gameRef.current;
    if (!g.player) return;
    // Check NPCs
    g.npcs.forEach((n: any) => {
      if (Math.hypot(g.player.x - n.x, g.player.y - n.y) < 70) {
        let body = 'تفضل بسؤالك...';
        if (n.type === 'sultan') body = 'ما أوامري اليوم؟';
        if (n.type === 'grandmaster') body = 'لن تسقط هذه القلعة أبداً! استعدوا للموت!';
        setDialog({ open: true, npc: n, body, opts: [], showInput: n.type === 'sheikh' });
      }
    });
    // Zones
    ZONES.forEach(z => {
      if (!g.room && g.player.x > z.wx && g.player.x < z.wx + z.ww && g.player.y > z.wy && g.player.y < z.wy + z.wh && z.room) {
        g.room = z.room; g.player.x = ROOMS[z.room].ox + ROOMS[z.room].rw / 2; g.player.y = ROOMS[z.room].oy + ROOMS[z.room].rh / 2;
      }
    });
    if (g.room) g.room = null;
  };

  const askSheikh = async (q: string) => {
    if (!aiRef.current) return;
    setLoading(true);
    try {
      const response = await aiRef.current.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ parts: [{ text: `أنت شيخ عالم إسلامي في العصر العثماني. أجب على هذا السؤال بإيجاز وحكمة: ${q}` }] }]
      });
      setDialog(d => d ? { ...d, body: response.text || 'لم أجد إجابة يا بني.' } : null);
    } catch (e) {
      setDialog(d => d ? { ...d, body: 'حدث خطأ في الاتصال.' } : null);
    }
    setLoading(false);
  };

  return (
    <div className="relative w-full h-screen flex items-center justify-center bg-black overflow-hidden">
      <canvas
        ref={canvasRef}
        width={VW}
        height={VH}
        className="block border-2 border-[#3a2a1466] cursor-crosshair"
        onMouseMove={(e) => {
          const r = canvasRef.current?.getBoundingClientRect();
          if (r) {
            gameRef.current.mx = (e.clientX - r.left) * (VW / r.width);
            gameRef.current.my = (e.clientY - r.top) * (VH / r.height);
          }
        }}
        onClick={() => {
          if (gameState === 'select') {
            // Handle select click
            const g = gameRef.current;
            const cols = 5;
            const cw = 162, ch = 115, gx = 8, gy = 8;
            const startX = (VW - (cols * cw + (cols - 1) * gx)) / 2;
            const startY = 82;
            CHARS.forEach((chDef, i) => {
              const col = i % cols, row = Math.floor(i / cols);
              const x = startX + col * (cw + gx), y = startY + row * (ch + gy);
              if (g.mx >= x && g.mx <= x + cw && g.my >= y && g.my <= y + ch) {
                startGame(chDef);
              }
            });
          } else if (gameState === 'game') {
            if (gameRef.current.player) {
              gameRef.current.player.attack(gameRef.current.enemies);
            }
          } else if (gameState === 'over' || gameState === 'win') {
            setGameState('select');
          }
        }}
      />

      <AnimatePresence>
        {dialog?.open && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            id="dlg"
            className="on"
          >
            <button id="dlg-x" onClick={() => setDialog(null)}>✕</button>
            <div id="dlg-speaker">{dialog.npc.name}</div>
            <div id="dlg-body">{dialog.body}</div>
            <div id="dlg-opts">
              {dialog.npc.type === 'sultan' && (
                <div className="flex flex-col gap-4 w-full p-2 bg-[#2a1a0a33] rounded border border-[#ffcc4433]">
                  {!recruitOpen ? (
                    <>
                      <div className="flex justify-between items-center text-[#ffcc44] font-bold text-sm">
                        <span>دفاع ({100 - attackPercent}%)</span>
                        <span>هجوم ({attackPercent}%)</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={attackPercent} 
                        onChange={(e) => setAttackPercent(parseInt(e.target.value))}
                        className="w-full h-2 bg-[#3a2a14] rounded-lg appearance-none cursor-pointer accent-[#ffcc44]"
                      />
                      <div className="flex gap-2">
                        <button className="dlg-opt flex-1" onClick={() => { applyArmyOrders(attackPercent); setDialog(null); }}>تأكيد الخطة</button>
                        <button className="dlg-opt" onClick={() => setRecruitOpen(true)}>تجنيد جنود 🪙</button>
                      </div>
                      <div className="flex gap-2">
                        <button className="dlg-opt flex-1" onClick={() => { setAttackPercent(100); applyArmyOrders(100); setDialog(null); }}>هجوم شامل</button>
                        <button className="dlg-opt flex-1" onClick={() => { setAttackPercent(0); applyArmyOrders(0); setDialog(null); }}>دفاع كامل</button>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <div className="text-[#ffcc44] font-bold text-sm mb-1">اختر الجندي لتجنيده:</div>
                      <div className="grid grid-cols-2 gap-2">
                        <button className="dlg-opt text-xs" onClick={() => buySoldier('warrior')}>محارب (50🪙)</button>
                        <button className="dlg-opt text-xs" onClick={() => buySoldier('knight')}>فارس (80🪙)</button>
                        <button className="dlg-opt text-xs" onClick={() => buySoldier('ninja')}>نينجا (100🪙)</button>
                        <button className="dlg-opt text-xs" onClick={() => buySoldier('wizard')}>ساحر (120🪙)</button>
                        <button className="dlg-opt text-xs" onClick={() => buySoldier('pirate')}>قرصان (90🪙)</button>
                        <button className="dlg-opt text-xs" onClick={() => buySoldier('robot')}>روبوت (110🪙)</button>
                      </div>
                      <button className="dlg-opt mt-2" onClick={() => setRecruitOpen(false)}>العودة للأوامر</button>
                    </div>
                  )}
                </div>
              )}
              <button className="dlg-opt" onClick={() => setDialog(null)}>وداعاً</button>
            </div>
            {dialog.showInput && (
              <div id="dlg-inp-row" className="flex">
                <input
                  id="dlg-inp"
                  placeholder="اسأل الشيخ..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      askSheikh((e.target as HTMLInputElement).value);
                      (e.target as HTMLInputElement).value = '';
                    }
                  }}
                />
                <button id="dlg-send" onClick={() => {
                  const inp = document.getElementById('dlg-inp') as HTMLInputElement;
                  askSheikh(inp.value);
                  inp.value = '';
                }}>إرسال ➤</button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {loading && <div id="loading" style={{ display: 'block' }}>الشيخ يفكر...</div>}

      <div className="absolute top-4 left-4 text-[#ffcc44] font-bold pointer-events-none flex flex-col gap-2">
        {gameState === 'game' && (
          <>
            <div className="bg-black/50 p-2 rounded border border-[#ffcc4433]">
              <div>🪙 {gold}</div>
              <div>LV {level}</div>
              <div>Kills {kills}</div>
            </div>
            <div className="bg-black/50 p-2 rounded border border-[#ffcc4433] text-xs">
              <div className="text-[#ffcc44] mb-1">أوامر السلطان:</div>
              <div className="text-white">{sultanOrder}</div>
            </div>
            <div className="bg-black/50 p-2 rounded border border-[#ff444433] text-xs">
              <div className="text-[#ff4444] mb-1">تحركات الأعداء:</div>
              <div className="text-white">{enemyOrder}</div>
            </div>
          </>
        )}
      </div>

      {gameState === 'game' && !dialog?.open && (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute bottom-4 right-4 text-[#ffcc44] text-[10px] bg-black/80 p-3 rounded-lg border border-[#ffcc4444] pointer-events-none backdrop-blur-sm"
        >
          <div className="font-bold mb-2 border-b border-[#ffcc4422] pb-1">التحكم (المفاتيح)</div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <span>WASD / الأسهم</span> <span className="text-white">: تحرك</span>
            <span>E</span> <span className="text-white">: تفاعل / دخول</span>
            <span>F / Click</span> <span className="text-white">: هجوم</span>
            <span>Space</span> <span className="text-white">: ضربة خاصة</span>
            <span>1, 2, 3</span> <span className="text-white">: تغيير السلاح</span>
            <span>Shift</span> <span className="text-white">: تسلل / ركض</span>
          </div>
        </motion.div>
      )}
    </div>
  );
}
