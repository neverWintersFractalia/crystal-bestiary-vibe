// ── Types ──────────────────────────────────────────────────────────────────
export interface Creature {
    id?: number;
    name: string;
    type: string;
    hp: number;
    mp: number;
    attack: number;
    defense: number;
    description?: string;
    /** Data URL (e.g. data:image/gif;base64,...) or URL of creature sprite image */
    sprite_url?: string;
}

export interface Character {
    id?: number;
    name: string;
    role: string;
    level: number;
    hp: number;
    mp: number;
    strength: number;
    magic: number;
}

export interface PartyMember {
    id?: number;
    character_id: number;
    slot: number;
    is_active?: number;  // 1 | 0 from SQLite
}

// ── HTTP client ────────────────────────────────────────────────────────────
const BASE = (window as any).__API_BASE__ ?? '/api';

async function req<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${BASE}${path}`, {
        ...init,
        headers: {
            'Content-Type': 'application/json',
            ...(init?.headers ?? {}),
        },
    });

    if (!res.ok) {
        let msg = `HTTP ${res.status}`;
        try {
            const body = await res.json();
            msg = body.error ?? body.message ?? msg;
        } catch {/* plain text or empty body */ }
        throw new Error(msg);
    }

    // 204 No Content
    if (res.status === 204) return undefined as unknown as T;
    return res.json() as Promise<T>;
}

// ── Creatures API ──────────────────────────────────────────────────────────
export const creaturesApi = {
    list: () => req<Creature[]>('/creatures'),
    get: (id: number) => req<Creature>(`/creatures/${id}`),
    create: (c: Creature) => req<Creature>('/creatures', { method: 'POST', body: JSON.stringify(c) }),
    update: (id: number, c: Creature) => req<Creature>(`/creatures/${id}`, { method: 'PUT', body: JSON.stringify(c) }),
    delete: (id: number) => req<void>(`/creatures/${id}`, { method: 'DELETE' }),
};

// ── Characters API ─────────────────────────────────────────────────────────
export const charactersApi = {
    list: () => req<Character[]>('/characters'),
    get: (id: number) => req<Character>(`/characters/${id}`),
    create: (c: Character) => req<Character>('/characters', { method: 'POST', body: JSON.stringify(c) }),
    update: (id: number, c: Character) => req<Character>(`/characters/${id}`, { method: 'PUT', body: JSON.stringify(c) }),
    delete: (id: number) => req<void>(`/characters/${id}`, { method: 'DELETE' }),
};

// ── Party Slots API ────────────────────────────────────────────────────────
export interface PartySlot { id?: number; slot: number; class_name: string; }

export const partySlotsApi = {
    list: () => req<PartySlot[]>('/party-slots'),
    set: (slot: number, class_name: string) =>
        req<PartySlot>('/party-slots', { method: 'POST', body: JSON.stringify({ slot, class_name }) }),
    remove: (slot: number) => req<void>(`/party-slots/${slot}`, { method: 'DELETE' }),
};

// ── Party API ──────────────────────────────────────────────────────────────
export const partyApi = {
    list: () => req<PartyMember[]>('/party'),
    add: (p: Omit<PartyMember, 'id'>) => req<PartyMember>('/party', { method: 'POST', body: JSON.stringify(p) }),
    move: (id: number, slot: number) => req<PartyMember>(`/party/${id}/slot`, { method: 'PATCH', body: JSON.stringify({ slot }) }),
    remove: (id: number) => req<void>(`/party/${id}`, { method: 'DELETE' }),
};
