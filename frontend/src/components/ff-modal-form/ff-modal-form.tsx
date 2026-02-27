import { Component, Prop, Event, EventEmitter, State, h } from '@stencil/core';

interface FieldDef {
    name: string;
    label: string;
    type: 'text' | 'number' | 'select' | 'textarea' | 'file';
    required?: boolean;
    value?: string;
    options?: string[];   // for type === 'select'
    min?: number;
    max?: number;
    /** For type === 'file', e.g. '.gif,image/gif' */
    accept?: string;
}

@Component({
    tag: 'ff-modal-form',
    styleUrl: 'ff-modal-form.css',
    shadow: false,
})
export class FfModalForm {
    @Prop() modalTitle: string = 'Form';
    @Prop() fields: FieldDef[] = [];
    @Prop() prefill: Record<string, any> = {};

    @Event() formSave!: EventEmitter<Record<string, any>>;
    @Event() formCancel!: EventEmitter<void>;

    @State() values: Record<string, string> = {};
    @State() errors: Record<string, string> = {};
    @State() submitted = false;
    /** Selected files for type === 'file' fields (e.g. sprite_url) */
    @State() fileValues: Record<string, File | null> = {};

    componentWillLoad() {
        // Initialize from fields & prefill (file fields stay empty in values)
        const init: Record<string, string> = {};
        this.fields.forEach(f => {
            if (f.type === 'file') return;
            const pre = this.prefill?.[f.name];
            init[f.name] = pre !== undefined && pre !== null ? String(pre) : (f.value ?? '');
        });
        this.values = init;
    }

    setFile(name: string, file: File | null) {
        this.fileValues = { ...this.fileValues, [name]: file };
    }

    setValue(name: string, raw: string) {
        this.values = { ...this.values, [name]: raw };
        if (this.submitted) this.validateField(name, raw);
    }

    validateField(name: string, val: string): boolean {
        const field = this.fields.find(f => f.name === name);
        if (!field) return true;
        if (field.required && val.trim() === '') {
            this.errors = { ...this.errors, [name]: `${field.label} is required` };
            return false;
        }
        if (field.type === 'number') {
            const n = Number(val);
            if (isNaN(n)) {
                this.errors = { ...this.errors, [name]: `${field.label} must be a number` };
                return false;
            }
            if (field.min !== undefined && n < field.min) {
                this.errors = { ...this.errors, [name]: `${field.label} must be ≥ ${field.min}` };
                return false;
            }
        }
        const updated = { ...this.errors };
        delete updated[name];
        this.errors = updated;
        return true;
    }

    private readFileAsDataUrl(file: File): Promise<string> {
        return new Promise((resolve, reject) => {
            const r = new FileReader();
            r.onload = () => resolve(r.result as string);
            r.onerror = () => reject(new Error('Failed to read file'));
            r.readAsDataURL(file);
        });
    }

    async handleSave() {
        this.submitted = true;
        let valid = true;
        this.fields.forEach(f => {
            if (f.type === 'file') return;
            if (!this.validateField(f.name, this.values[f.name] ?? '')) valid = false;
        });
        if (!valid) return;

        // Build result: coerce number fields, then add file fields as base64 data URLs
        const result: Record<string, any> = {};
        this.fields.forEach(f => {
            if (f.type === 'file') return;
            result[f.name] = f.type === 'number'
                ? Number(this.values[f.name] ?? 0)
                : (this.values[f.name] ?? '');
        });

        for (const f of this.fields.filter(x => x.type === 'file')) {
            const file = this.fileValues[f.name];
            if (file) {
                try {
                    result[f.name] = await this.readFileAsDataUrl(file);
                } catch (_) {
                    this.errors = { ...this.errors, [f.name]: `Could not read ${f.label}` };
                    return;
                }
            }
        }

        this.formSave.emit(result);
    }

    handleOverlayClick(e: MouseEvent) {
        if ((e.target as HTMLElement).classList.contains('ff-modal-overlay')) {
            this.formCancel.emit();
        }
    }

    renderField(f: FieldDef) {
        const val = this.values[f.name] ?? '';
        const err = this.errors[f.name];
        const id = `ff-form-${f.name}`;

        return (
            <div class={`ff-form__field ${err ? 'ff-form__field--error' : ''}`} key={f.name}>
                <label class="ff-label" htmlFor={id}>
                    {f.label}{f.required && <span class="ff-form__required" aria-hidden="true"> *</span>}
                </label>

                {f.type === 'file' ? (
                    <input
                        id={id}
                        class="ff-input"
                        type="file"
                        accept={f.accept ?? '.gif,image/gif'}
                        onChange={(e) => this.setFile(f.name, (e.target as HTMLInputElement).files?.[0] ?? null)}
                    />
                ) : f.type === 'select' ? (
                    <select
                        id={id}
                        class="ff-select"
                        onInput={(e) => this.setValue(f.name, (e.target as HTMLSelectElement).value)}
                    >
                        {(f.options ?? []).map(opt => (
                            <option value={opt} selected={val === opt}>{opt}</option>
                        ))}
                    </select>
                ) : f.type === 'textarea' ? (
                    <textarea
                        id={id}
                        class="ff-textarea"
                        rows={3}
                        onInput={(e) => this.setValue(f.name, (e.target as HTMLTextAreaElement).value)}
                    >{val}</textarea>
                ) : (
                    <input
                        id={id}
                        class="ff-input"
                        type={f.type}
                        value={val}
                        min={f.min}
                        max={f.max}
                        onInput={(e) => this.setValue(f.name, (e.target as HTMLInputElement).value)}
                    />
                )}

                {err && <span class="ff-form__error-msg" role="alert">{err}</span>}
            </div>
        );
    }

    render() {
        return (
            <div
                class="ff-modal-overlay"
                role="dialog"
                aria-modal="true"
                aria-label={this.modalTitle}
                onClick={(e) => this.handleOverlayClick(e)}
            >
                <div class="ff-modal ff-panel ff-panel--gold ff-panel--glow">
                    {/* Title bar */}
                    <div class="ff-modal__titlebar">
                        <span class="ff-modal__title">{this.modalTitle}</span>
                        <button
                            class="ff-modal__close"
                            onClick={() => this.formCancel.emit()}
                            aria-label="Close form"
                        >✕</button>
                    </div>

                    {/* Fields grid */}
                    <div class="ff-form__body">
                        {this.fields.map(f => this.renderField(f))}
                    </div>

                    {/* Actions */}
                    <div class="ff-modal__actions">
                        <button
                            id="ff-modal-cancel-btn"
                            class="ff-btn ff-btn--ghost"
                            type="button"
                            onClick={() => this.formCancel.emit()}
                        >Cancel</button>
                        <button
                            id="ff-modal-save-btn"
                            class="ff-btn ff-btn--gold"
                            type="button"
                            onClick={() => this.handleSave()}
                        >✔ Save</button>
                    </div>
                </div>
            </div>
        );
    }
}
