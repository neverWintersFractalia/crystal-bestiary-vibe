import { Component, State, h } from '@stencil/core';
import { partySlotsApi, PartySlot } from '../../utils/api';

const CLASSES = [
    { key: 'warrior',    label: 'Warrior'    },
    { key: 'ninja',      label: 'Ninja'      },
    { key: 'red_mage',   label: 'Red Mage'   },
    { key: 'white_mage', label: 'White Mage' },
    { key: 'master',     label: 'Master'     },
];

const ALL_SLOTS = [1, 2, 3, 4] as const;

@Component({
    tag: 'ff-party-manager',
    styleUrl: 'ff-party-manager.css',
    shadow: false,
})
export class FfPartyManager {
    @State() partySlots: PartySlot[] = [];
    @State() loading = true;
    @State() error: string | null = null;

    async componentWillLoad() { await this.loadParty(); }

    async loadParty() {
        this.loading = true;
        this.error = null;
        try {
            this.partySlots = await partySlotsApi.list();
        } catch (e: any) {
            this.error = e.message;
        } finally {
            this.loading = false;
        }
    }

    isClassInParty(key: string): boolean {
        return this.partySlots.some(s => s.class_name === key);
    }

    get nextFreeSlot(): number | null {
        for (let i = 1; i <= 4; i++) {
            if (!this.partySlots.some(s => s.slot === i)) return i;
        }
        return null;
    }

    async addClass(key: string) {
        if (this.isClassInParty(key)) return;
        const freeSlot = this.nextFreeSlot;
        if (freeSlot === null) return;
        this.error = null;
        try {
            await partySlotsApi.set(freeSlot, key);
            await this.loadParty();
        } catch (e: any) {
            this.error = e.message;
        }
    }

    async removeClass(slot: number) {
        this.error = null;
        try {
            await partySlotsApi.remove(slot);
            await this.loadParty();
        } catch (e: any) {
            this.error = e.message;
        }
    }

    startBattle() {
        window.location.href = '/battle';
    }

    render() {
        if (this.loading) {
            return (
                <div class="ff-loading" style={{ padding: 'var(--ff-spacing-xl) 0' }}>
                    <span class="ff-blink">▶</span> Loading party data...
                </div>
            );
        }

        const partyFull  = this.partySlots.length >= 4;
        const partyEmpty = this.partySlots.length === 0;

        return (
            <section class="ff-party-manager" aria-label="Party Selection">
                <div class="ff-page-header">
                    <h1 class="ff-page-title">⚔ PARTY SELECTION</h1>
                </div>

                {this.error && (
                    <div class="ff-error" role="alert">
                        ⚠ {this.error}
                        <button
                            class="ff-btn ff-btn--sm"
                            style={{ marginLeft: 'var(--ff-spacing-md)' }}
                            onClick={() => { this.error = null; }}
                        >✕</button>
                    </div>
                )}

                {/* ── Class Selector ── */}
                <section class="ff-party__section" aria-label="Hero Classes">
                    <h2 class="ff-section-title">SELECT YOUR HEROES</h2>
                    <div class="ff-party__class-grid">
                        {CLASSES.map(cls => {
                            const inParty = this.isClassInParty(cls.key);
                            return (
                                <button
                                    key={cls.key}
                                    class={[
                                        'ff-party__class-tile ff-panel',
                                        inParty ? 'ff-party__class-tile--selected' : '',
                                    ].join(' ')}
                                    onClick={() => this.addClass(cls.key)}
                                    disabled={inParty || partyFull}
                                    aria-label={inParty ? `${cls.label} (in party)` : `Add ${cls.label} to party`}
                                    title={inParty ? `${cls.label} is already in your party` : partyFull ? 'Party is full (max 4)' : `Add ${cls.label}`}
                                >
                                    <img
                                        src={`/assets/party/${cls.key}_idle.gif`}
                                        alt={cls.label}
                                        class="ff-party__class-gif"
                                    />
                                    <span class="ff-party__class-label">{cls.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* ── Party Slots ── */}
                <section class="ff-party__section" aria-label="Active Party">
                    <h2 class="ff-section-title">YOUR PARTY ({this.partySlots.length} / 4)</h2>
                    <div class="ff-party__slots" role="list">
                        {ALL_SLOTS.map(slot => {
                            const member = this.partySlots.find(s => s.slot === slot);
                            const cls    = member ? CLASSES.find(c => c.key === member.class_name) : null;
                            return (
                                <div
                                    key={slot}
                                    class={[
                                        'ff-party__slot ff-panel',
                                        member ? 'ff-party__slot--filled' : 'ff-party__slot--empty',
                                    ].join(' ')}
                                    role="listitem"
                                    aria-label={member && cls ? `Slot ${slot}: ${cls.label}` : `Slot ${slot}: Empty`}
                                >
                                    <div class="ff-party__slot-label">SLOT {slot}</div>
                                    {member && cls ? (
                                        <div class="ff-party__slot-content">
                                            <img
                                                src={`/assets/party/${member.class_name}_idle.gif`}
                                                alt={cls.label}
                                                class="ff-party__slot-gif"
                                            />
                                            <span class="ff-party__slot-name">{cls.label}</span>
                                            <button
                                                class="ff-btn ff-btn--sm ff-btn--danger ff-party__slot-remove"
                                                onClick={() => this.removeClass(slot)}
                                                aria-label={`Remove ${cls.label} from party`}
                                            >✕</button>
                                        </div>
                                    ) : (
                                        <div class="ff-party__slot-empty-content">
                                            <span class="ff-party__slot-drop-hint">— Empty —</span>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* ── Battle Button ── */}
                <div class="ff-party__battle-row">
                    <button
                        class="ff-btn ff-btn--gold ff-party__battle-btn"
                        onClick={() => this.startBattle()}
                        disabled={partyEmpty}
                        aria-label={partyEmpty ? 'Add at least one hero to start a battle' : 'Start Battle'}
                    >
                        ⚔ START BATTLE
                    </button>
                </div>
            </section>
        );
    }
}
