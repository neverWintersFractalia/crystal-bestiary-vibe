import { Component, h } from '@stencil/core';

@Component({
    tag: 'app-root',
    styleUrl: 'app-root.css',
    shadow: false,
})
export class AppRoot {
    render() {
        return (
            <stencil-router root="/">
                <div class="app-shell">
                    <ff-navbar />

                    {/* id="main-content" is the skip-link target for keyboard accessibility */}
                    <main class="app-main ff-animate-page" id="main-content" role="main">
                        <div class="ff-container">
                            <app-route-view />
                        </div>
                    </main>

                    <footer class="app-footer" role="contentinfo">
                        <span class="app-footer__crystal" aria-hidden="true">✦</span>
                        <span class="app-footer__text">Crystal Bestiary &amp; Party Manager</span>
                        <span class="app-footer__crystal" aria-hidden="true">✦</span>
                    </footer>
                </div>
            </stencil-router>
        );
    }
}
