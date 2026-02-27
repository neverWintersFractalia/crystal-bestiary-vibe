import { Component, State, h } from '@stencil/core';
import { injectHistory } from '@stencil/router';

@Component({
    tag: 'ff-navbar',
    styleUrl: 'ff-navbar.css',
    shadow: false,
})
export class FfNavbar {
    @State() menuOpen = false;
    @State() pathname = '/';

    /** Injected by @stencil/router when inside stencil-router */
    history?: { push: (path: string) => void };
    location?: { pathname: string };

    componentWillLoad() {
        if (typeof window !== 'undefined') {
            this.pathname = window.location.pathname || '/';
        }
    }

    componentDidLoad() {
        if (typeof window !== 'undefined') {
            window.addEventListener('popstate', this.onPopState);
        }
    }

    componentDidUpdate() {
        if (this.location?.pathname !== undefined && this.location.pathname !== this.pathname) {
            this.pathname = this.location.pathname;
        }
    }

    disconnectedCallback() {
        if (typeof window !== 'undefined') {
            window.removeEventListener('popstate', this.onPopState);
        }
    }

    private onPopState = () => {
        this.pathname = window.location.pathname || '/';
    };

    /** Navigate using router history when available, else fallback to pushState + popstate */
    private navigateTo = (e: MouseEvent, path: string) => {
        const target = e.currentTarget as HTMLAnchorElement;
        const href = (target?.getAttribute?.('href') || path).replace(/^https?:\/\/[^/]+/, '') || '/';
        if (!href || href.startsWith('http') || href.startsWith('#')) return;
        e.preventDefault();
        if (this.pathname === href) {
            this.closeMenu();
            return;
        }
        if (this.history?.push) {
            this.history.push(href);
            this.pathname = href;
            window.dispatchEvent(new CustomEvent('app-navigate', { detail: { path: href } }));
        } else {
            window.history.pushState({}, '', href);
            this.pathname = href;
            window.dispatchEvent(new PopStateEvent('popstate', { state: window.history.state }));
            window.dispatchEvent(new CustomEvent('app-navigate', { detail: { path: href } }));
        }
        this.closeMenu();
    };

    toggleMenu() { this.menuOpen = !this.menuOpen; }
    closeMenu() { this.menuOpen = false; }

    private isBestiaryActive = () => this.pathname === '/' || this.pathname === '/bestiary';
    private isPartyActive = () => this.pathname === '/party';

    render() {
        return (
            <nav class="ff-navbar ff-panel" role="navigation" aria-label="Main navigation">
                {/* Brand */}
                <div class="ff-navbar__brand">
                    <a href="/bestiary" class="ff-navbar__logo-link" onClick={(e) => this.navigateTo(e, '/bestiary')}>
                        <span class="ff-navbar__crystal" aria-hidden="true">✦</span>
                        <span class="ff-navbar__title">Crystal Bestiary</span>
                        <span class="ff-navbar__crystal" aria-hidden="true">✦</span>
                    </a>
                </div>

                {/* Desktop Links */}
                <ul class="ff-navbar__links" role="list">
                    <li>
                        <a
                            href="/bestiary"
                            class={`ff-navbar__link ${this.isBestiaryActive() ? 'ff-navbar__link--active' : ''}`}
                            onClick={(e) => this.navigateTo(e, '/bestiary')}
                        >
                            <span class="ff-navbar__link-icon" aria-hidden="true">⚔</span>
                            Bestiary
                        </a>
                    </li>
                    <li>
                        <a
                            href="/party"
                            class={`ff-navbar__link ${this.isPartyActive() ? 'ff-navbar__link--active' : ''}`}
                            onClick={(e) => this.navigateTo(e, '/party')}
                        >
                            <span class="ff-navbar__link-icon" aria-hidden="true">👥</span>
                            Party
                        </a>
                    </li>
                </ul>

                {/* Mobile burger */}
                <button
                    class={`ff-navbar__burger ${this.menuOpen ? 'ff-navbar__burger--open' : ''}`}
                    onClick={() => this.toggleMenu()}
                    aria-label={this.menuOpen ? 'Cerrar menú' : 'Abrir menú'}
                    aria-expanded={String(this.menuOpen)}
                    aria-controls="ff-navbar-drawer"
                >
                    <span aria-hidden="true"></span>
                    <span aria-hidden="true"></span>
                    <span aria-hidden="true"></span>
                </button>

                {/* Mobile drawer */}
                <div
                    id="ff-navbar-drawer"
                    class={`ff-navbar__drawer ${this.menuOpen ? 'ff-navbar__drawer--open' : ''}`}
                    aria-hidden={String(!this.menuOpen)}
                >
                    <a href="/bestiary" class="ff-navbar__drawer-link" onClick={(e) => this.navigateTo(e, '/bestiary')}>
                        ⚔ Bestiary
                    </a>
                    <a href="/party" class="ff-navbar__drawer-link" onClick={(e) => this.navigateTo(e, '/party')}>
                        👥 Party Manager
                    </a>
                </div>
            </nav>
        );
    }
}

injectHistory(FfNavbar);
