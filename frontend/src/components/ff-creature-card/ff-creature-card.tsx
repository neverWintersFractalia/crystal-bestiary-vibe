import { Component, Prop, Event, EventEmitter, h } from '@stencil/core';
import { Creature } from '../../utils/api';
import { getCreatureSprite } from '../../utils/creature-sprites';

// Color de borde por tipo
const TYPE_COLORS: Record<string, string> = {
    Beast: '#e87c4c',
    Undead: '#9b59b6',
    Dragon: '#e84c4c',
    Elemental: '#e8a84c',
    Fiend: '#c0392b',
    Humanoid: '#7ec8e3',
    Machine: '#95a5a6',
};

const MAX_STAT = 999;
function statPercent(val = 0): string {
    return `${Math.min(100, (val / MAX_STAT) * 100).toFixed(1)}%`;
}

@Component({
    tag: 'ff-creature-card',
    styleUrl: 'ff-creature-card.css',
    shadow: false,
})
export class FfCreatureCard {
    @Prop() creature!: Creature;
    @Prop() deleting: boolean = false;
    @Event() edit!: EventEmitter<void>;
    @Event() delete!: EventEmitter<void>;

    render() {
        const { name, type, hp = 0, mp = 0, attack = 0, defense = 0, description, sprite_url } = this.creature;
        const color = TYPE_COLORS[type] ?? 'var(--ff-white)';
        const svgStr = getCreatureSprite(type);
        const hasImage = sprite_url && (sprite_url.startsWith('data:') || sprite_url.startsWith('http'));

        return (
            <article
                class={`ff-creature-card ff-panel ff-panel--decorated ${this.deleting ? 'ff-creature-card--deleting' : ''}`}
                style={{ '--type-color': color } as any}
                aria-label={`Creature: ${name}`}
            >
                {/* Header */}
                <header class="ff-creature-card__header">
                    <div
                        class="ff-creature-card__sprite"
                        role="img"
                        aria-label={hasImage ? `${name} sprite` : `${type} sprite`}
                    >
                        {hasImage ? (
                            <img src={sprite_url} alt="" class="ff-creature-card__sprite-img" />
                        ) : (
                            <div class="ff-creature-card__sprite-svg" innerHTML={svgStr} />
                        )}
                    </div>
                    <div class="ff-creature-card__identity">
                        <h2 class="ff-creature-card__name">{name}</h2>
                        <span class="ff-creature-card__type-badge" style={{ color, borderColor: color }}>
                            {type}
                        </span>
                    </div>
                </header>

                {/* Stat bars */}
                <div class="ff-creature-card__stats" aria-label="Stats">
                    {[
                        { label: 'HP', value: hp, cls: 'hp' },
                        { label: 'MP', value: mp, cls: 'mp' },
                        { label: 'ATK', value: attack, cls: 'atk' },
                        { label: 'DEF', value: defense, cls: 'def' },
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
                                    style={{ width: statPercent(s.value) }}
                                />
                            </div>
                            <span class="ff-stat-bar__value">{s.value}</span>
                        </div>
                    ))}
                </div>

                {/* Description */}
                {description && (
                    <p class="ff-creature-card__desc">{description}</p>
                )}

                {/* Actions */}
                <footer class="ff-creature-card__actions">
                    <button
                        class="ff-btn ff-btn--sm ff-btn--crystal"
                        onClick={() => this.edit.emit()}
                        aria-label={`Edit ${name}`}
                        disabled={this.deleting}
                    >✏ Edit</button>
                    <button
                        class="ff-btn ff-btn--sm ff-btn--danger"
                        onClick={() => this.delete.emit()}
                        aria-label={`Delete ${name}`}
                        disabled={this.deleting}
                    >{this.deleting ? '...' : '✕ Delete'}</button>
                </footer>
            </article>
        );
    }
}
