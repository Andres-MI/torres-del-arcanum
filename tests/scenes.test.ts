import { describe, expect, it } from 'vitest';
import { apply, advance, newGame, upgrade } from '../src/engine/game.ts';
import { B, TRAITS } from '../src/engine/data.ts';
import { die } from '../src/engine/daily.ts';
import { crown } from '../src/engine/mages.ts';
import { sceneOf } from '../src/engine/scenes.ts';
import type { Scene } from '../src/shared/types.ts';
import { MOMENT, sceneText } from '../src/ui/es.ts';

const old = (seed = 4) => { const s = newGame({ school: 'P', seed, orientation: 'scribes' }); s.tick = 800 * 4; return s; };
describe('Escenas de la crónica', () => {
  it('solo se despide con escena a quien llevaba tiempo o había llegado lejos', () => {
    const s = old(), m = s.mages[1]!; expect(sceneOf(s, m, 'death')).toMatchObject({ kind: 'death', years: 2, founder: true });
    m.joinedDay = 700; expect(sceneOf(s, m, 'death')).toBeUndefined();
    m.enlightened = true; expect(sceneOf(s, m, 'death')).toBeDefined(); m.enlightened = false; m.specialty = 'astrologer'; expect(sceneOf(s, m, 'death')).toBeDefined();
  });
  it('en una racha de muertes hay una sola escena, salvo la del Archimago', () => {
    const s = old(), [boss, a, b, c] = [...s.mages]; die(s, a!, 'illness'); s.tick += 4; die(s, b!, 'illness'); die(s, boss!, 'illness');
    expect(s.chronicle.filter((e) => e.key.startsWith('mage.death')).map((e) => !!e.scene)).toEqual([true, false, true]);
    s.tick += B.scenes.gap * 4; crown(s, c!); expect(s.chronicle.at(-1)!.scene).toMatchObject({ kind: 'crown', before: boss!.name });
    const d = s.mages[0]!; s.tick += 4; die(s, d, 'age'); expect(s.chronicle.at(-1)!.scene).toBeDefined();
  });
  it('recuerda los grimorios de esa persona y guarda su retrato de entonces', () => {
    const s = old(), m = s.mages[1]!; for (const level of [1, 2]) s.chronicle.push({ tick: 50, key: 'book.done', weight: 3, data: { name: m.name, spell: 'healing', level } });
    const x = sceneOf(s, m, 'death')!; m.look.hair = 'cano'; expect(x.look.hair === 'cano' && x.look === m.look).toBe(false); expect(x).toMatchObject({ books: 2, book: 'healing:2' });
    expect(sceneText(x, m.name).join(' ')).toContain('2 grimorios');
  });
  it('no cambia nada de la partida: ni azar ni valores', () => {
    const s = old(), before = JSON.stringify(s); for (const m of s.mages) for (const k of ['death', 'light', 'crown'] as const) sceneOf(s, m, k); expect(JSON.stringify(s)).toBe(before);
  });
  it('iluminarse deja escena y las partidas de antes siguen funcionando', () => {
    const s = old(); const m = s.mages[1]!; m.focus = 99; s.buildings.meditationHall!.level = 4; let n = 0;
    while (!m.enlightened && n++ < 200) { m.focus = 99; m.health = 100; m.illness = null; m.schedule = [{ kind: 'meditate' }, { kind: 'meditate' }, { kind: 'meditate' }, { kind: 'meditate' }]; advance(s, 4); if (!s.mages.includes(m)) break; }
    expect(m.enlightened).toBe(true); expect(s.chronicle.find((e) => e.key === 'mage.enlightened')!.scene).toMatchObject({ kind: 'light', lit: 1 });
    for (const e of s.chronicle) delete e.scene; upgrade(s); expect(apply(s, { type: 'dismissGuards' }).ok).toBe(true);
  });
  it('hay texto para cada rasgo y ninguno sale roto', () => {
    expect(Object.keys(MOMENT).sort()).toEqual(Object.keys(TRAITS).sort()); const all = Object.values(MOMENT).flat(); expect(new Set(all).size).toBe(all.length);
    for (const t of all) expect(t).not.toMatch(/[—–{}]/);
    const s = old(), base = sceneOf(s, s.mages[1]!, 'death')!;
    for (const trait of Object.keys(TRAITS)) for (const kind of ['death', 'light', 'crown'] as const) for (const more of [{}, { books: 1, book: 'prime:4', years: 1, founder: false, lit: 3, people: 1 }, { years: 0, founder: false, people: 2, before: 'Ana de Vic', enlightened: true, rank: 'archmage', task: { kind: 'copy', arg: 'prime:2' } }] as Partial<Scene>[]) {
      const lines = sceneText({ ...base, trait, kind, ...more } as Scene, 'Oria de Vic'); expect(lines.join(' ')).not.toMatch(/undefined|\bnull\b|NaN|1 años|1 personas/); expect(lines.join(' ').length).toBeLessThan(560);
    }
  });
});
