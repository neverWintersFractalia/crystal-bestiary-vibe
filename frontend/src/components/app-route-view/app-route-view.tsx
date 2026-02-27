import { Component, State, h } from '@stencil/core';

const EVENT_NAVIGATE = 'app-navigate';

/**
 * Renders a single route view based on pathname.
 * Listens to 'app-navigate' (dispatched by navbar) and popstate so the UI updates
 * when Party/Bestiary are clicked, without depending on the router context.
 */
@Component({
    tag: 'app-route-view',
    styleUrl: 'app-route-view.css',
    shadow: false,
})
export class AppRouteView {
    @State() pathname = '/';
    private onNavigate = (e: Event) => { this.pathname = (e as CustomEvent<{ path: string }>).detail?.path ?? '/'; };
    private onPopState = () => { this.pathname = window.location.pathname || '/'; };

    componentWillLoad() {
        if (typeof window !== 'undefined') this.pathname = window.location.pathname || '/';
    }

    componentDidLoad() {
        if (typeof window !== 'undefined') {
            window.addEventListener(EVENT_NAVIGATE, this.onNavigate);
            window.addEventListener('popstate', this.onPopState);
        }
    }

    disconnectedCallback() {
        if (typeof window !== 'undefined') {
            window.removeEventListener(EVENT_NAVIGATE, this.onNavigate);
            window.removeEventListener('popstate', this.onPopState);
        }
    }

    render() {
        const path = this.pathname;
        const isParty = path === '/party';
        const isBattle = path === '/battle';
        const isBestiary = path === '/' || path === '/bestiary';

        if (isParty) return <ff-party-manager />;
        if (isBattle) return <ff-battle />;
        if (isBestiary) return <ff-bestiary />;
        return <ff-bestiary />;
    }
}
