/**
 * Battle screen — types and helpers (BATTLE_PLAN.md)
 */
import type { Creature, PartySlot } from './api';

export interface BattleHero {
    slot: number;
    class_name: string;
    hp: number;
    maxHp: number;
    mp: number;
    attack: number;
    defense: number;
}

export interface BattleCreature extends Creature {
    currentHp: number;
}

const rand = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

/** Create battle heroes from party slots: HP=1000, mp/attack/defense random */
export function createBattleHeroes(partySlots: PartySlot[]): BattleHero[] {
    return partySlots
        .filter(s => s.class_name)
        .map(s => ({
            slot: s.slot,
            class_name: s.class_name,
            hp: 1000,
            maxHp: 1000,
            mp: rand(50, 200),
            attack: rand(20, 80),
            defense: rand(10, 50),
        }));
}

/** Fisher–Yates shuffle then take first n */
export function pickRandomCreatures(creatures: Creature[], n: number): Creature[] {
    const arr = [...creatures];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.slice(0, n);
}

/** Convert creatures to BattleCreature with currentHp = creature.hp */
export function toBattleCreatures(creatures: Creature[]): BattleCreature[] {
    return creatures.map(c => ({
        ...c,
        currentHp: c.hp,
    }));
}

/** Damage formula: max(1, attack - defense) */
export function dealDamage(
    attacker: { attack: number },
    defender: { defense: number }
): number {
    return Math.max(1, attacker.attack - defender.defense);
}

/** Background filenames in assets/background (add files to match) */
export const BATTLE_BACKGROUNDS = ['bg1.png', 'bg2.png', 'bg3.png'];

export function pickRandomBackground(): string | null {
    if (BATTLE_BACKGROUNDS.length === 0) return null;
    return BATTLE_BACKGROUNDS[Math.floor(Math.random() * BATTLE_BACKGROUNDS.length)];
}
