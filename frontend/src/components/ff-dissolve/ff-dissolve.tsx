import { Component, Prop, Event, EventEmitter, Element, Watch, h } from '@stencil/core';
import { dissolveElement, DissolveOptions } from '../../utils/dissolve';

/**
 * `<ff-dissolve>` — Wrapper HOC de disolución cristalina
 *
 * Uso:
 * ```html
 * <ff-dissolve active={this.isDeleting} duration={750} onDissolveEnd={() => this.remove()}>
 *   <div class="mi-card">...</div>
 * </ff-dissolve>
 * ```
 *
 * Cuando `active` cambia de false → true se inicia la animación.
 * El evento `dissolveEnd` se emite al terminar para que el padre elimine el elemento.
 */
@Component({
    tag: 'ff-dissolve',
    styleUrl: 'ff-dissolve.css',
    shadow: false,
})
export class FfDissolve {
    @Element() host!: HTMLElement;

    /** Trigger the dissolve animation when set to true */
    @Prop() active: boolean = false;

    /** Animation duration in ms */
    @Prop() duration: number = 750;

    /** Particle grid resolution in px (smaller = more particles, heavier) */
    @Prop() resolution: number = 5;

    /** Emitted when the dissolve animation finishes */
    @Event() dissolveEnd!: EventEmitter<void>;

    private running = false;

    @Watch('active')
    onActiveChange(newVal: boolean) {
        if (newVal && !this.running) {
            this.startDissolve();
        }
    }

    componentDidLoad() {
        if (this.active && !this.running) {
            this.startDissolve();
        }
    }

    private startDissolve() {
        this.running = true;

        // Find the first real child to dissolve
        const target = this.host.firstElementChild as HTMLElement | null;
        if (!target) {
            this.dissolveEnd.emit();
            this.running = false;
            return;
        }

        const options: DissolveOptions = {
            duration: this.duration,
            resolution: this.resolution,
            onComplete: () => {
                this.running = false;
                this.dissolveEnd.emit();
            },
        };

        // Small rAF delay to let the DOM settle after active=true
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                dissolveElement(target, options);
            });
        });
    }

    render() {
        return <slot />;
    }
}
