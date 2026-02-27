import { Component, State, h } from '@stencil/core';
import { partySlotsApi, creaturesApi } from '../../utils/api';
import type { PartySlot } from '../../utils/api';
import {
    createBattleHeroes,
    pickRandomCreatures,
    toBattleCreatures,
    dealDamage,
    pickRandomBackground,
    type BattleHero,
    type BattleCreature,
} from '../../utils/battle';
import { getCreatureSprite } from '../../utils/creature-sprites';

const CLASS_LABELS: Record<string, string> = {
    warrior: 'Warrior',
    ninja: 'Ninja',
    red_mage: 'Red Mage',
    white_mage: 'White Mage',
    master: 'Master',
};

type BattlePhase = 'loading' | 'fighting' | 'victory' | 'defeat';

const TURN_DELAY_MS = 700;
const POST_BATTLE_REDIRECT_MS = 3000;
const DISSOLVE_DURATION = 700;

@Component({
    tag: 'ff-battle',
    styleUrl: 'ff-battle.css',
    shadow: false,
})
export class FfBattle {
    @State() phase: BattlePhase = 'loading';
    @State() party: PartySlot[] = [];
    @State() battleHeroes: BattleHero[] = [];
    @State() battleCreatures: BattleCreature[] = [];
    @State() dissolvingHeroSlots = new Set<number>();
    @State() dissolvingCreatureIds = new Set<number>();
    @State() removedHeroSlots = new Set<number>();
    @State() removedCreatureIds = new Set<number>();
    @State() backgroundImage: string | null = null;

    private battleStopped = false;

    async componentWillLoad() {
        try {
            const [slots, creatures] = await Promise.all([
                partySlotsApi.list(),
                creaturesApi.list(),
            ]);
            this.party = slots;
            if (slots.length === 0) {
                this.phase = 'fighting'; // show empty message
                return;
            }
            this.battleHeroes = createBattleHeroes(slots);
            const picked = pickRandomCreatures(creatures, 4);
            this.battleCreatures = toBattleCreatures(picked);
            this.backgroundImage = pickRandomBackground();
            this.phase = 'fighting';
            setTimeout(() => this.runBattleLoop(), 500);
        } catch {
            this.party = [];
            this.phase = 'fighting';
        }
    }

    private isHeroAlive(h: BattleHero): boolean {
        return h.hp > 0 && !this.removedHeroSlots.has(h.slot);
    }

    private isCreatureAlive(c: BattleCreature): boolean {
        return c.currentHp > 0 && c.id != null && !this.removedCreatureIds.has(c.id);
    }

    private runBattleLoop() {
        if (this.battleStopped || this.phase !== 'fighting') return;

        const livingHeroes = this.battleHeroes.filter(h => this.isHeroAlive(h));
        const livingCreatures = this.battleCreatures.filter(c => this.isCreatureAlive(c));

        if (livingHeroes.length === 0) {
            this.phase = 'defeat';
            this.scheduleRedirect();
            return;
        }
        if (livingCreatures.length === 0) {
            this.phase = 'victory';
            this.scheduleRedirect();
            return;
        }

        let nextHeroes = [...this.battleHeroes];
        let nextCreatures = this.battleCreatures.map(c => ({ ...c }));

        for (const hero of livingHeroes) {
            const target = livingCreatures[Math.floor(Math.random() * livingCreatures.length)];
            if (!target || target.currentHp <= 0) continue;
            const dmg = dealDamage(hero, target);
            const idx = nextCreatures.findIndex(c => c.id === target.id);
            if (idx === -1) continue;
            nextCreatures[idx] = {
                ...nextCreatures[idx],
                currentHp: Math.max(0, nextCreatures[idx].currentHp - dmg),
            };
            if (nextCreatures[idx].currentHp <= 0 && target.id != null) {
                this.dissolvingCreatureIds = new Set([...this.dissolvingCreatureIds, target.id]);
            }
        }

        const stillLivingCreatures = nextCreatures.filter(c =>
            c.currentHp > 0 && c.id != null && !this.removedCreatureIds.has(c.id)
        );

        for (const creature of stillLivingCreatures) {
            const targets = nextHeroes.filter(h => this.isHeroAlive(h));
            if (targets.length === 0) break;
            const target = targets[Math.floor(Math.random() * targets.length)];
            const dmg = dealDamage(creature, target);
            const hi = nextHeroes.findIndex(h => h.slot === target.slot);
            if (hi === -1) continue;
            nextHeroes[hi] = {
                ...nextHeroes[hi],
                hp: Math.max(0, nextHeroes[hi].hp - dmg),
            };
            if (nextHeroes[hi].hp <= 0) {
                this.dissolvingHeroSlots = new Set([...this.dissolvingHeroSlots, target.slot]);
            }
        }

        this.battleHeroes = nextHeroes;
        this.battleCreatures = nextCreatures;

        setTimeout(() => this.runBattleLoop(), TURN_DELAY_MS);
    }

    private scheduleRedirect() {
        this.battleStopped = true;
        setTimeout(() => {
            window.dispatchEvent(new CustomEvent('app-navigate', { detail: { path: '/party' } }));
        }, POST_BATTLE_REDIRECT_MS);
    }

    private onHeroDissolveEnd(slot: number) {
        this.removedHeroSlots = new Set([...this.removedHeroSlots, slot]);
        this.dissolvingHeroSlots = new Set([...this.dissolvingHeroSlots].filter(s => s !== slot));
    }

    private onCreatureDissolveEnd(id: number) {
        this.removedCreatureIds = new Set([...this.removedCreatureIds, id]);
        this.dissolvingCreatureIds = new Set([...this.dissolvingCreatureIds].filter(i => i !== id));
    }

    private goToParty() {
        window.dispatchEvent(new CustomEvent('app-navigate', { detail: { path: '/party' } }));
    }

    render() {
        if (this.phase === 'loading') {
            return (
                <div class="ff-loading ff-battle__loading">
                    <span class="ff-blink">▶</span> Preparing battle...
                </div>
            );
        }

        const bgStyle = this.backgroundImage
            ? { backgroundImage: `url(/assets/background/${this.backgroundImage})` }
            : {};

        const visibleHeroes = this.battleHeroes.filter(h => !this.removedHeroSlots.has(h.slot));
        const visibleCreatures = this.battleCreatures.filter(
            c => c.id != null && !this.removedCreatureIds.has(c.id)
        );

        return (
            <section
                class="ff-battle ff-panel"
                aria-label="Battle Screen"
                style={bgStyle}
            >
                <h1 class="ff-battle__title">
                    {this.phase === 'fighting' && '⚔ BATTLE ⚔'}
                    {this.phase === 'victory' && '★ VICTORY ★'}
                    {this.phase === 'defeat' && '✕ DEFEAT ✕'}
                </h1>

                {this.party.length === 0 ? (
                    <p class="ff-battle__empty">No heroes in party. Go back and recruit some!</p>
                ) : (
                    <div class="ff-battle__arena">
                        <div class="ff-battle__side ff-battle__heroes">
                            {visibleHeroes.map(hero => (
                                <div key={hero.slot} class="ff-battle__unit ff-battle__hero ff-panel">
                                    <div class="ff-battle__unit-stats">
                                        <span>HP {hero.hp}/{hero.maxHp}</span>
                                        <span>MP {hero.mp}</span>
                                        <span>ATK {hero.attack}</span>
                                        <span>DEF {hero.defense}</span>
                                    </div>
                                    <ff-dissolve
                                        active={this.dissolvingHeroSlots.has(hero.slot)}
                                        duration={DISSOLVE_DURATION}
                                        resolution={4}
                                        onDissolveEnd={() => this.onHeroDissolveEnd(hero.slot)}
                                    >
                                        <div class="ff-battle__unit-sprite">
                                            <img
                                                src={`/assets/party/${hero.class_name}_attack.gif`}
                                                alt={CLASS_LABELS[hero.class_name] ?? hero.class_name}
                                                class="ff-battle__sprite-img"
                                            />
                                        </div>
                                    </ff-dissolve>
                                    <span class="ff-battle__unit-name">
                                        {CLASS_LABELS[hero.class_name] ?? hero.class_name}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div class="ff-battle__side ff-battle__creatures">
                            {visibleCreatures.map(creature => {
                                const id = creature.id!;
                                const hasImage = creature.sprite_url &&
                                    (creature.sprite_url.startsWith('data:') || creature.sprite_url.startsWith('http'));
                                const svgStr = getCreatureSprite(creature.type);
                                return (
                                    <div key={id} class="ff-battle__unit ff-battle__creature ff-panel">
                                        <div class="ff-battle__unit-stats">
                                            <span>HP {creature.currentHp}/{creature.hp}</span>
                                            <span>MP {creature.mp}</span>
                                            <span>ATK {creature.attack}</span>
                                            <span>DEF {creature.defense}</span>
                                        </div>
                                        <ff-dissolve
                                            active={this.dissolvingCreatureIds.has(id)}
                                            duration={DISSOLVE_DURATION}
                                            resolution={4}
                                            onDissolveEnd={() => this.onCreatureDissolveEnd(id)}
                                        >
                                            <div class="ff-battle__unit-sprite">
                                                {hasImage ? (
                                                    <img
                                                        src={creature.sprite_url!}
                                                        alt={creature.name}
                                                        class="ff-battle__sprite-img"
                                                    />
                                                ) : (
                                                    <div
                                                        class="ff-battle__creature-svg"
                                                        innerHTML={svgStr}
                                                    />
                                                )}
                                            </div>
                                        </ff-dissolve>
                                        <span class="ff-battle__unit-name">{creature.name}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div class="ff-battle__footer">
                    <button
                        class="ff-btn ff-btn--crystal ff-battle__back-btn"
                        onClick={() => this.goToParty()}
                        aria-label="Back to Party"
                    >
                        ← Back to Party
                    </button>
                    {(this.phase === 'victory' || this.phase === 'defeat') && (
                        <p class="ff-battle__redirect-msg">
                            Returning to Party in {POST_BATTLE_REDIRECT_MS / 1000}s...
                        </p>
                    )}
                </div>
            </section>
        );
    }
}
