import { Component, State, h } from '@stencil/core';
import { creaturesApi, Creature } from '../../utils/api';

const PAGE_SIZE = 8;
const CREATURE_TYPES = ['All', 'Beast', 'Undead', 'Dragon', 'Elemental', 'Fiend', 'Humanoid', 'Machine'];

@Component({
    tag: 'ff-bestiary',
    styleUrl: 'ff-bestiary.css',
    shadow: false,
})
export class FfBestiary {
    @State() allCreatures: Creature[] = [];
    @State() loading = true;
    @State() error: string | null = null;

    // ── UI State ─────────────────────────────────────────────────────
    @State() searchQuery = '';
    @State() filterType = 'All';
    @State() currentPage = 1;
    @State() showForm = false;
    @State() editTarget: Creature | null = null;

    /** IDs currently mid-dissolve — shown as dissolving in the card grid */
    @State() dissolvingIds: Set<number> = new Set();

    async componentWillLoad() {
        await this.loadCreatures();
    }

    async loadCreatures() {
        this.loading = true;
        this.error = null;
        try {
            this.allCreatures = await creaturesApi.list();
        } catch (e: any) {
            this.error = e.message;
        } finally {
            this.loading = false;
        }
    }

    // ── Computed ──────────────────────────────────────────────────────
    get filtered(): Creature[] {
        const q = this.searchQuery.toLowerCase().trim();
        return this.allCreatures.filter(c => {
            const matchType = this.filterType === 'All' || c.type === this.filterType;
            const matchSearch = !q || c.name.toLowerCase().includes(q) || c.type.toLowerCase().includes(q);
            return matchType && matchSearch;
        });
    }

    get totalPages(): number {
        return Math.max(1, Math.ceil(this.filtered.length / PAGE_SIZE));
    }

    get paginated(): Creature[] {
        const start = (this.currentPage - 1) * PAGE_SIZE;
        return this.filtered.slice(start, start + PAGE_SIZE);
    }

    // ── Handlers ──────────────────────────────────────────────────────
    onSearch(val: string) { this.searchQuery = val; this.currentPage = 1; }
    onFilterType(val: string) { this.filterType = val; this.currentPage = 1; }
    goToPage(p: number) { this.currentPage = Math.min(Math.max(1, p), this.totalPages); }

    openCreate() { this.editTarget = null; this.showForm = true; }
    openEdit(c: Creature) { this.editTarget = { ...c }; this.showForm = true; }

    /**
     * Phase 4: Delete triggers the dissolve animation FIRST.
     * The card's ff-dissolve wrapper activates → animation plays →
     * dissolveEnd fires → API call removes from DOM.
     */
    startDeleteDissolve(id: number) {
        // Mark as dissolving to activate the ff-dissolve wrapper
        this.dissolvingIds = new Set([...this.dissolvingIds, id]);
    }

    async onDissolveComplete(id: number) {
        // Animation done → call API
        this.error = null;
        try {
            await creaturesApi.delete(id);
            this.allCreatures = this.allCreatures.filter(c => c.id !== id);
            this.dissolvingIds = new Set([...this.dissolvingIds].filter(x => x !== id));
            if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;
        } catch (e: any) {
            // Re-show the card if API fails
            this.dissolvingIds = new Set([...this.dissolvingIds].filter(x => x !== id));
            this.error = e.message;
        }
    }

    async handleSave(data: Partial<Creature>) {
        try {
            // When editing, keep existing sprite_url if no new file was submitted
            const payload: Partial<Creature> = { ...this.editTarget, ...data };
            if (this.editTarget?.id && this.editTarget.sprite_url && !payload.sprite_url) {
                payload.sprite_url = this.editTarget.sprite_url;
            }
            if (this.editTarget?.id) {
                const updated = await creaturesApi.update(this.editTarget.id, payload as Creature);
                this.allCreatures = this.allCreatures.map(c => c.id === updated.id ? updated : c);
            } else {
                const created = await creaturesApi.create(payload as Creature);
                this.allCreatures = [created, ...this.allCreatures];
            }
            this.showForm = false;
        } catch (e: any) {
            this.error = e.message;
        }
    }

    // ── Toolbar ───────────────────────────────────────────────────────
    renderToolbar() {
        return (
            <div class="ff-bestiary__toolbar">
                <div class="ff-search ff-bestiary__search">
                    <span class="ff-search__icon">🔍</span>
                    <input
                        id="bestiary-search"
                        class="ff-input ff-search__input"
                        type="search"
                        placeholder="Search creatures..."
                        value={this.searchQuery}
                        onInput={(e) => this.onSearch((e.target as HTMLInputElement).value)}
                        aria-label="Search creatures"
                    />
                </div>
                <div class="ff-bestiary__filter">
                    <label class="ff-label" htmlFor="bestiary-type-filter">Type</label>
                    <select
                        id="bestiary-type-filter"
                        class="ff-select ff-bestiary__select"
                        onInput={(e) => this.onFilterType((e.target as HTMLSelectElement).value)}
                    >
                        {CREATURE_TYPES.map(t => (
                            <option value={t} selected={this.filterType === t}>{t}</option>
                        ))}
                    </select>
                </div>
                <button id="bestiary-add-btn" class="ff-btn ff-btn--gold" onClick={() => this.openCreate()}>
                    + New Creature
                </button>
            </div>
        );
    }

    renderResults() {
        const { filtered, paginated, totalPages, currentPage } = this;

        if (this.loading) {
            return <div class="ff-loading"><span class="ff-blink">▶</span> Loading bestiary...</div>;
        }

        if (filtered.length === 0) {
            return (
                <div class="ff-empty">
                    {this.searchQuery || this.filterType !== 'All'
                        ? '— No creatures match your search —'
                        : '— Bestiary is empty. Add your first creature! —'
                    }
                </div>
            );
        }

        return (
            <div>
                <p class="ff-bestiary__count">
                    Showing <strong>{filtered.length}</strong> creature{filtered.length !== 1 ? 's' : ''}
                    {totalPages > 1 && ` · Page ${currentPage} / ${totalPages}`}
                </p>

                <div class="ff-bestiary__grid ff-stagger">
                    {paginated.map((c, i) => {
                        const isDissolving = this.dissolvingIds.has(c.id!);
                        return (
                            <div class="ff-animate-in" style={{ animationDelay: `${i * 0.05}s` }} key={c.id}>
                                {/*
                  ff-dissolve wraps the card.
                  active={isDissolving} triggers the crystal dissolve effect.
                  onDissolveEnd fires after animation → then we call the API.
                */}
                                <ff-dissolve
                                    active={isDissolving}
                                    duration={700}
                                    resolution={4}
                                    onDissolveEnd={() => this.onDissolveComplete(c.id!)}
                                >
                                    <ff-creature-card
                                        creature={c}
                                        deleting={isDissolving}
                                        onEdit={() => this.openEdit(c)}
                                        onDelete={() => this.startDeleteDissolve(c.id!)}
                                    />
                                </ff-dissolve>
                            </div>
                        );
                    })}
                </div>

                {totalPages > 1 && this.renderPagination()}
            </div>
        );
    }

    renderPagination() {
        const { currentPage, totalPages } = this;
        return (
            <div class="ff-pagination" role="navigation" aria-label="Pagination">
                <button class="ff-btn ff-btn--sm" onClick={() => this.goToPage(1)} disabled={currentPage === 1} aria-label="First page">«</button>
                <button class="ff-btn ff-btn--sm" onClick={() => this.goToPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous page">‹</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(p => Math.abs(p - currentPage) <= 2)
                    .map(p => (
                        <button
                            class={`ff-btn ff-btn--sm ${p === currentPage ? 'ff-btn--gold' : ''}`}
                            onClick={() => this.goToPage(p)}
                            aria-current={p === currentPage ? 'page' : undefined}
                        >{p}</button>
                    ))}
                <button class="ff-btn ff-btn--sm" onClick={() => this.goToPage(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Next page">›</button>
                <button class="ff-btn ff-btn--sm" onClick={() => this.goToPage(totalPages)} disabled={currentPage === totalPages} aria-label="Last page">»</button>
            </div>
        );
    }

    render() {
        return (
            <section class="ff-bestiary" aria-label="Creature Bestiary">
                <div class="ff-page-header">
                    <h1 class="ff-page-title">⚔ Bestiary</h1>
                </div>

                {this.error && (
                    <div class="ff-error" role="alert">
                        ⚠ {this.error}
                        <button class="ff-btn ff-btn--sm ff-bestiary__retry" onClick={() => { this.error = null; this.loadCreatures(); }}>Retry</button>
                    </div>
                )}

                {this.renderToolbar()}
                {this.renderResults()}

                {this.showForm && (
                    <ff-modal-form
                        modalTitle={this.editTarget ? 'Edit Creature' : 'New Creature'}
                        fields={[
                            { name: 'name', label: 'Name', type: 'text', required: true, value: this.editTarget?.name ?? '' },
                            { name: 'type', label: 'Type', type: 'select', required: true, value: this.editTarget?.type ?? 'Beast', options: CREATURE_TYPES.slice(1) },
                            { name: 'sprite_url', label: 'Sprite (GIF)', type: 'file', required: false, accept: '.gif,image/gif' },
                            { name: 'hp', label: 'HP', type: 'number', required: false, value: String(this.editTarget?.hp ?? 100), min: 0 },
                            { name: 'mp', label: 'MP', type: 'number', required: false, value: String(this.editTarget?.mp ?? 50), min: 0 },
                            { name: 'attack', label: 'Attack', type: 'number', required: false, value: String(this.editTarget?.attack ?? 10), min: 0 },
                            { name: 'defense', label: 'Defense', type: 'number', required: false, value: String(this.editTarget?.defense ?? 10), min: 0 },
                            { name: 'description', label: 'Description', type: 'textarea', required: false, value: this.editTarget?.description ?? '' },
                        ]}
                        prefill={{ ...this.editTarget }}
                        onFormSave={(e: CustomEvent) => this.handleSave(e.detail)}
                        onFormCancel={() => { this.showForm = false; }}
                    />
                )}
            </section>
        );
    }
}
