import { describe, expect, it } from 'vitest';
import type { GameState, Orientation } from '../src/shared/types.ts';
import { advance, apply, buildCost, newGame, upgrade } from '../src/engine/game.ts';
import { add, freeSites, levelOf, usable } from '../src/engine/core.ts';
import { ROLES, bestSkill, favourite, promise, prospects, roleOf } from '../src/engine/recruit.ts';
import { pantry, pantryCost } from '../src/engine/trade.ts';
import { taskError } from '../src/engine/tasks.ts';
import { ADVICE, GOOD, ORIGIN, PROMISE, ROLE, TASKING, TIPS, VERDICT, WELCOME, taskName } from '../src/ui/es.ts';

const ALL: Orientation[] = ['scribes', 'herbalists', 'breeders'];
const empty = (seed = 1, orientation: Orientation = 'scribes') => newGame({ school: 'P', seed, orientation, recruit: true });

describe('Consejos por sección', () => {
  it('se marcan una vez, se quitan y se repiten', () => {
    const s = newGame({ school: 'P', seed: 1, orientation: 'scribes' }); expect(s.guide).toEqual([]);
    apply(s, { type: 'guide', tip: 'works' }); apply(s, { type: 'guide', tip: 'works' }); expect(s.guide).toEqual(['works']);
    apply(s, { type: 'guide', on: false }); expect(s.guide).toBeNull(); apply(s, { type: 'guide', on: true }); expect(s.guide).toEqual([]);
    expect(apply(s, { type: 'guide' }).ok).toBe(false);
  });
  it('las partidas de antes siguen como estaban', () => {
    const s = newGame({ school: 'P', seed: 1, orientation: 'scribes' }) as Partial<GameState> & GameState;
    delete (s as Partial<GameState>).guide; delete (s as Partial<GameState>).hiring; upgrade(s); expect(s.guide).toBeNull(); expect(s.hiring).toBeNull();
    (s as unknown as { guide: number }).guide = 3; upgrade(s); expect(s.guide).toEqual([]);
  });
  it('lo que aconseja construir se puede pagar el primer día', () => {
    for (const orientation of ALL) {
      const s = newGame({ school: 'P', seed: 1, orientation }), id = levelOf(s, 'library') ? 'workshop' : 'library', { gold, ...mats } = buildCost(id, 1);
      expect(ADVICE[id]).toBeDefined(); expect(levelOf(s, id)).toBe(0); expect(s.gold).toBeGreaterThanOrEqual(gold); for (const [p, q] of Object.entries(mats)) expect(usable(s, p)).toBeGreaterThanOrEqual(q);
      expect(apply(s, { type: 'build', building: id, site: freeSites(s)[0]! }).ok, orientation).toBe(true); advance(s, 4);
    }
  });
  it('son cortos y no llevan guiones largos', () => {
    for (const t of Object.values(TIPS)) expect(t.text.split(' ').length, t.text).toBeLessThan(56);
    for (const t of [...WELCOME, ...Object.values(TIPS).map((x) => x.text), ...Object.values(ROLE).map((x) => x.text), ...Object.values(GOOD).flat(), ...Object.values(VERDICT), ...Object.values(TASKING), ...Object.values(PROMISE)]) expect(t).not.toMatch(/[—–]/);
  });
});

describe('Elegir a los cinco magos', () => {
  it('empieza vacía, con el tiempo parado y sin admitir otras órdenes', () => {
    const s = empty(); expect(s.mages).toHaveLength(0); expect(s.chronicle).toHaveLength(0);
    const before = structuredClone(s); advance(s, 500); expect(s).toEqual(before);
    expect(apply(s, { type: 'buy', product: 'bread', qty: 1 })).toEqual({ ok: false, error: 'hiring' }); expect(s).toEqual(before);
    expect(apply(s, { type: 'hire', id: 999, task: { kind: 'lead' } }).ok).toBe(false);
  });
  it('siempre hay alguien que encaja, con tareas que puede hacer y textos para todo', () => {
    for (const orientation of ALL) for (let seed = 1; seed <= 40; seed++) {
      const s = empty(seed, orientation);
      for (let r = 0; r < ROLES; r++) {
        const role = roleOf(s, r), pool = s.hiring!.pool; expect(s.hiring!.round).toBe(r); expect(ROLE[`${role.id}.${orientation}`] ?? ROLE[role.id]).toBeDefined();
        expect(new Set([...s.mages, ...pool].map((m) => m.name.split(' ')[0])).size).toBe(r + pool.length);
        if (role.rank === 'mage') { expect(favourite(s).skills[role.skill!]).toBeGreaterThanOrEqual(42); if (role.id === 'vigor') expect(prospects(s, favourite(s))[0]!.skill).toBe('vigor'); }
        for (const m of pool) {
          const jobs = prospects(s, m); expect(jobs.length).toBeGreaterThan(0); expect(GOOD[bestSkill(m)]).toBeDefined(); expect(ORIGIN[m.past.origin]).toBeDefined();
          for (const j of jobs) { expect(taskError(s, m, j.task)).toBeNull(); expect(taskName(j.task)).toBeTruthy(); }
          const p = promise(s, m); if (p === 'library' || p === 'laboratory') expect(levelOf(s, p)).toBe(0);
        }
        const m = pool[(seed + r) % pool.length]!; expect(apply(s, { type: 'hire', id: m.id, task: prospects(s, m)[0]!.task }).ok).toBe(true);
      }
      expect(s.hiring).toBeNull(); expect(s.mages.map((m) => m.rank)).toEqual(['archmage', 'mage', 'mage', 'mage', 'apprentice']);
      expect(s.mages.every((m) => m.schedule.filter((t) => t!.kind === 'meditate').length === 2)).toBe(true);
      expect(s.chronicle.some((e) => e.key === 'school.founded')).toBe(true); expect(s.goals).toHaveLength(3);
    }
  });
  it('en la escuela de escribas, a quien se prefiere para los libros puede copiar desde el primer día', () => {
    for (let seed = 1; seed <= 40; seed++) { const s = empty(seed); apply(s, { type: 'hire', id: favourite(s).id }); expect(prospects(s, favourite(s)).some((j) => j.task.kind === 'library'), `${seed}`).toBe(true); }
  });
  it('Baltasar puede elegir a todos, y la escuela abre con la comida que pide cada tarea', () => {
    for (const orientation of ALL) for (let seed = 1; seed <= 10; seed++) {
      const s = empty(seed, orientation); expect(apply(s, { type: 'hire', id: null }).ok).toBe(true); expect(s.mages).toHaveLength(5); expect(pantryCost(s)).toBe(0);
      advance(s, 60); expect(s.graves).toHaveLength(0);
    }
  });
  it('completando la despensa cada cuatro días nadie muere en dos meses, Cuaresma incluida', () => {
    for (const orientation of ALL) for (let seed = 1; seed <= 10; seed++) {
      const s = empty(seed, orientation); apply(s, { type: 'hire', id: null });
      for (let d = 0; d < 60; d++) { if (d % 4 === 0) expect(apply(s, { type: 'provision' }).ok).toBe(true); advance(s, 4); }
      expect(s.graves, `${orientation} ${seed}`).toHaveLength(0);
    }
  });
  it('la despensa no cuenta lo que se va a estropear', () => {
    const s = empty(2); apply(s, { type: 'hire', id: null }); add(s, 'bread', 200);
    const bread = pantry(s).find((x) => x.diet === 'bread')!; expect(bread.days).toBeGreaterThanOrEqual(4); expect(bread.days).toBeLessThanOrEqual(5);
  });
  it('la despensa se compra entera o no se compra', () => {
    const s = newGame({ school: 'P', seed: 1, orientation: 'scribes' }); s.mages[2]!.schedule[0] = { kind: 'chop' }; const bill = pantryCost(s); expect(bill).toBeGreaterThan(0);
    s.gold = bill - 1; const before = structuredClone(s); expect(apply(s, { type: 'provision' })).toEqual({ ok: false, error: 'cannot-afford' }); expect(s).toEqual(before);
    s.gold = bill; expect(apply(s, { type: 'provision' }).ok).toBe(true); expect(s.gold).toBeLessThan(5); expect(pantry(s).every((x) => !x.missing)).toBe(true);
  });
});
