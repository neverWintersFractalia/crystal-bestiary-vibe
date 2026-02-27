import { Component, Prop, h } from '@stencil/core';
import { Character } from '../../utils/api';
import { ROLE_ICONS, ROLE_COLORS } from '../../utils/character-utils';

const MAX_STAT = 999;
function pct(v = 0) { return `${Math.min(100, (v / MAX_STAT) * 100).toFixed(1)}%`; }

@Component({
    tag: 'ff-character-card',
    styleUrl: 'ff-character-card.css',
    shadow: false,
})
export class FfCharacterCard {
    @Prop() character!: Character;
    /** Show compact version (used inside party slots) */
    @Prop() compact: boolean = false;
    /** Show "In Party" badge */
    @Prop() inParty: boolean = false;

    render() {
        const { name, role, level = 1, hp = 0, mp = 0, strength = 0, magic = 0 } = this.character;
        const icon = ROLE_ICONS[role] ?? '👤';
        const color = ROLE_COLORS[role] ?? 'var(--ff-white)';

        if (this.compact) {
            return (
                <article class="ff-character-card ff-character-card--compact" aria-label={`${name} — ${role}`}>
                    <div class="ff-character-card__compact-row">
                        <span class="ff-character-card__icon" role="img" aria-label={role}>{icon}</span>
                        <div class="ff-character-card__compact-info">
                            <span class="ff-character-card__name">{name}</span>
                            <span class="ff-character-card__role-badge" style={{ color, borderColor: color }}>
                                {role} · Lv.{level}
                            </span>
                        </div>
                    </div>
                    <div class="ff-character-card__mini-stats">
                        <span style={{ color: 'var(--ff-green)' }}>HP {hp}</span>
                        <span style={{ color: 'var(--ff-crystal)' }}>MP {mp}</span>
                    </div>
                </article>
            );
        }

        return (
            <article
                class="ff-character-card ff-panel ff-panel--decorated"
                style={{ '--role-color': color } as any}
                aria-label={`Character: ${name}`}
            >
                {/* Header */}
                <header class="ff-character-card__header">
                    <div class="ff-character-card__icon-wrap">
                        <span class="ff-character-card__icon" role="img" aria-label={role}>{icon}</span>
                    </div>
                    <div class="ff-character-card__identity">
                        <h3 class="ff-character-card__name">{name}</h3>
                        <div class="ff-character-card__meta">
                            <span class="ff-character-card__role-badge" style={{ color, borderColor: color }}>
                                {role}
                            </span>
                            <span class="ff-character-card__level">Lv.{level}</span>
                        </div>
                    </div>
                    {this.inParty && (
                        <span class="ff-character-card__in-party-badge">IN PARTY</span>
                    )}
                </header>

                {/* Stat bars */}
                <div class="ff-character-card__stats" aria-label="Character stats">
                    {[
                        { label: 'HP', value: hp, cls: 'hp' },
                        { label: 'MP', value: mp, cls: 'mp' },
                        { label: 'STR', value: strength, cls: 'str' },
                        { label: 'MAG', value: magic, cls: 'mag' },
                    ].map(s => (
                        <div class="ff-stat-bar" key={s.label}>
                            <span class="ff-stat-bar__label">{s.label}</span>
                            <div
                                class="ff-stat-bar__track"
                                role="progressbar"
                                aria-valuenow={s.value}
                                aria-valuemax={MAX_STAT}
                                aria-label={`${s.label}: ${s.value}`}
                            >
                                <div
                                    class={`ff-stat-bar__fill ff-stat-bar__fill--${s.cls}`}
                                    style={{ width: pct(s.value) }}
                                />
                            </div>
                            <span class="ff-stat-bar__value">{s.value}</span>
                        </div>
                    ))}
                </div>
            </article>
        );
    }
}
