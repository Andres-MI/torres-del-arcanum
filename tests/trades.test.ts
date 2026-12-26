import { describe, expect, it } from 'vitest';
import type { GameState, Mage, Schedule, Task, TaskKind } from '../src/shared/types.ts';
import { TASKS } from '../src/engine/data.ts';
import { add, usable } from '../src/engine/core.ts';
import { advance, apply, newGame, upgrade } from '../src/engine/game.ts';
import { addCreature } from '../src/engine/herd.ts';
import { createMage } from '../src/engine/mages.ts';
import { dietOf } from '../src/engine/daily.ts';
import { JOBS, TRADES, choices, current, isTrade, jobKey, ranked, teachersOf, toTrade, tradeOf } from '../src/engine/trades.ts';
import { taskError } from '../src/engine/tasks.ts';
import { TASK, TRADE, taskName } from '../src/ui/es.ts';

const all = (t: Task): Schedule => [t, t, t, t].map((x) => ({ ...x })) as Schedule;
function school(): { s: GameState; m: Mage } {
  const s = newGame({ school: 'P', seed: 4, orientation: 'scribes' });
  for (const b of Object.values(s.buildings)) b.level = 1;
  s.lastEventDay = 1e6; for (const x of s.mages) x.schedule = [null, null, null, null];
  const m = s.mages.find((x) => x.rank === 'mage')!; Object.assign(m.skills, { talent: 60, dexterity: 60, erudition: 60, vigor: 60 });
  return { s, m };
}

describe('Oficios', () => {
  it('cada tarea antigua va a un oficio con su misma habilidad y comida', () => {
    for (const t of TRADES) for (const j of JOBS[t]) { expect(tradeOf(j), jobKey(j)).toBe(t); expect(TASKS[j.kind].diet, jobKey(j)).toBe(TASKS[t].diet); if (t !== 'class') expect(TASKS[j.kind].skill).toBe(TASKS[t].skill); expect(taskName(j)).not.toBe(j.kind); }
    for (const k of Object.keys(TASKS) as TaskKind[]) if (TASKS[k].args) for (const arg of TASKS[k].args!) if (k !== 'forge') expect(isTrade(tradeOf({ kind: k, arg })), `${k}:${arg}`).toBe(true);
    for (const t of TRADES) { expect(TASK[t]).toBeTruthy(); expect(TRADE[t]).toBeDefined(); }
  });
  it('nadie elige entre más de 13 cosas', () => {
    const { s, m } = school(), list = () => (Object.keys(TASKS) as TaskKind[]).filter((k) => (isTrade(k) || tradeOf({ kind: k }) === k) && !taskError(s, m, TASKS[k].args ? { kind: k, arg: TASKS[k].args![0]! } : { kind: k }));
    expect(list()).toHaveLength(12);
    for (const sp of ['necromancer', 'astrologer', 'summoner', 'runesmith'] as const) { m.specialty = sp; expect(list(), sp).toHaveLength(13); }
  });
  it('se hace lo que más falta, y lo fijado va primero', () => {
    const { s, m } = school(); s.store.wood = []; m.schedule = all({ kind: 'materials' });
    expect(current(s, m, m.schedule[0], 0)).toEqual({ kind: 'chop' });
    expect(apply(s, { type: 'order', trade: 'materials', job: 'mine:crystal' }).ok).toBe(true); const had = usable(s, 'crystal'); advance(s, 8);
    expect(usable(s, 'wood')).toBe(0); expect(usable(s, 'crystal')).toBeGreaterThan(had);
    expect(apply(s, { type: 'order', trade: 'materials', job: null }).ok).toBe(true); advance(s, 4); expect(usable(s, 'wood')).toBeGreaterThan(0);
    for (const job of ['distill:healthPotion', 'nada']) expect(apply(s, { type: 'order', trade: 'materials', job }).ok).toBe(false);
  });
  it('si lo fijado no se puede hacer, no se queda parado', () => {
    const { s, m } = school(); apply(s, { type: 'order', trade: 'workshop', job: 'craft:ink' }); s.store.galls = [];
    expect(ranked(s, m, 'workshop').map(jobKey)).not.toContain('craft:ink'); expect(current(s, m, { kind: 'workshop' }, 0)).toEqual({ kind: 'craft', arg: 'flask' });
    add(s, 'galls', 20); add(s, 'dust', 5); expect(current(s, m, { kind: 'workshop' }, 0)).toEqual({ kind: 'craft', arg: 'ink' });
  });
  it('en el aula enseña quien más sabe y aprenden los demás', () => {
    const { s, m } = school(), kid = s.mages.find((x) => x.rank === 'apprentice')!, before = kid.skills.talent; Object.assign(kid.skills, { talent: 10 });
    m.schedule = all({ kind: 'class' }); kid.schedule = all({ kind: 'class' });
    expect(teachersOf(s, [kid, m])).toEqual([m]); expect(teachersOf(s, [m])).toEqual([]); expect(before).toBeGreaterThan(0);
    advance(s, 3); expect(m.done).toEqual(['teach', 'teach', 'teach']); expect(kid.done).toEqual(['learn', 'learn', 'learn']); expect(kid.skills.talent).toBeGreaterThan(10);
  });
  it('al acabar el grimorio elegido se sigue con otro', () => {
    const { s, m } = school(); add(s, 'parchment', 60); add(s, 'ink', 60); add(s, 'quill', 60); m.schedule = all({ kind: 'library' });
    expect(current(s, m, { kind: 'library' }, 0)).toEqual({ kind: 'copy', arg: 'architecture:1' });
    apply(s, { type: 'order', trade: 'library', job: 'copy:healing:1' }); s.books.push({ spell: 'healing', level: 1, pages: 249, total: 250, condition: 100 });
    advance(s, 2); expect(s.orders.library).toBeUndefined(); advance(s, 2); expect(s.books.some((b) => b.spell === 'architecture' && b.pages > 0)).toBe(true);
    expect(choices(s, 'library').map(jobKey)).not.toContain('copy:healing:1'); expect(choices(s, 'library').map(jobKey)).toContain('copy:healing:2');
  });
  it('en el huerto se siega en los ratos libres si hay quien se coma el heno', () => {
    const { s, m } = school(); s.tick = 4 * 95; s.creatures = []; s.store.hay = []; for (const p of s.plots) p.crop = null; m.schedule = all({ kind: 'garden' }); advance(s, 4); expect(usable(s, 'hay')).toBe(0);
    addCreature(s, 'mossGoat', 'f', -400); advance(s, 4); expect(usable(s, 'hay')).toBeGreaterThan(0);
  });
  it('un aprendiz solo hace lo que ya podía hacer', () => {
    const { s } = school(), kid = s.mages.find((x) => x.rank === 'apprentice')!; s.store.stone = [];
    expect(ranked(s, kid, 'materials')).toEqual([{ kind: 'chop' }]); expect(taskError(s, kid, { kind: 'laboratory' })).toBe('not-for-apprentices'); expect(taskError(s, kid, { kind: 'library' })).toBe('not-for-apprentices');
  });
  it('las partidas de antes pasan a oficios y conservan el grimorio elegido', () => {
    const s = newGame({ school: 'P', seed: 1, orientation: 'scribes' }), [, a, b, c] = s.mages as [Mage, Mage, Mage, Mage]; delete (s as Partial<GameState>).orders;
    a.schedule = all({ kind: 'copy', arg: 'healing:1' }); b.schedule = [{ kind: 'mine', arg: 'stone' }, { kind: 'garden', arg: 'hay' }, null, { kind: 'meditate' }]; c.schedule = all({ kind: 'fish' }); b.streak = { mine: 3, chop: 1 };
    const diet = dietOf(a); upgrade(s);
    expect(s.orders).toEqual({ library: 'copy:healing:1' }); expect(a.schedule[0]).toEqual({ kind: 'library' }); expect(b.schedule).toEqual([{ kind: 'materials' }, { kind: 'garden' }, null, { kind: 'meditate' }]);
    expect(c.schedule[0]).toEqual({ kind: 'fish' }); expect(b.streak).toEqual({ materials: 3 }); expect(dietOf(a)).toBe(diet); const once = structuredClone(s); upgrade(s); expect(s).toEqual(once);
    expect(toTrade({ kind: 'grind', arg: 'dust' })).toEqual({ kind: 'workshop' });
  });
  it('con todos los oficios en marcha no hay azar escondido', () => {
    const make = () => { const { s } = school(); while (s.mages.length < 8) createMage(s, 'mage', true, [25, 30]); s.mages.slice(1).forEach((m, i) => { m.schedule = all({ kind: (['materials', 'kitchen', 'workshop', 'laboratory', 'library', 'class', 'class'] as const)[i % 7]! }); if (taskError(s, m, m.schedule[0]!)) m.schedule = all({ kind: 'materials' }); }); advance(s, 80); return s; };
    expect(make()).toEqual(make());
  });
});
