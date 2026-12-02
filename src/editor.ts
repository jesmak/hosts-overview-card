/**
 * The card's visual editor: its title, the machines, each opening its own settings under it, the levels the metrics turn
 * yellow and red at, how the card rounds its height to the rows of a sections view and how a list that scrolls shows that
 * there is more. Its height mode is set in YAML only.
 */
import { LitElement, css, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { DEFAULT_SCROLL_INDICATOR, DEFAULT_THRESHOLDS } from "./const";
import { scrollIndicatorData, scrollIndicatorSchema, tidyScrollIndicator } from "./fade";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { rowStepData, rowStepSchema, tidyRowStep } from "./rows";
import { METRICS } from "./types";
import type { DiskConfig, HostsOverviewCardConfig, MachineConfig } from "./types";

interface SchemaEntry {
    name: string;
}

/** How long typing pauses before the change goes to Home Assistant. */
const TYPING_MS = 350;

const SENSOR = { entity: { filter: { domain: "sensor" } } };
const BINARY = { entity: { filter: { domain: "binary_sensor" } } };

function machineSchema(machines: MachineConfig[], index: number, text: (key: string) => string): unknown[] {
    const own = machines[index]?.name.trim();
    // Only a machine that runs on no other can be a host, as the card nests one level deep.
    const hosts = machines.filter((m, i) => i !== index && !m.parent?.trim() && m.name.trim() && m.name.trim() !== own);
    return [
        { name: "name", required: true, selector: { text: {} } },
        { name: "icon", selector: { icon: {} } },
        {
            name: "parent",
            selector: {
                select: {
                    mode: "dropdown",
                    options: [{ value: "", label: "–" }, ...hosts.map((m) => ({ value: m.name.trim(), label: m.name }))],
                },
            },
        },
        { name: "status", selector: { entity: {} } },
        { name: "wake", selector: { entity: { filter: { domain: "button" } } } },
        {
            type: "expandable",
            name: "parts_section",
            flatten: true,
            schema: [
                "cpu",
                "memory",
                "memory_used",
                "memory_total",
                "disk",
                "disk_used",
                "disk_total",
                "swap",
                "load",
                "temperature",
                "last_boot",
            ].map((name) => ({ name, selector: SENSOR })),
        },
        {
            type: "expandable",
            name: "upkeep_section",
            flatten: true,
            schema: [
                { name: "updates", selector: { entity: { multiple: true, filter: { domain: "update" } } } },
                { name: "packages", selector: SENSOR },
                { name: "packages_security_attribute", selector: { text: {} } },
                { name: "attention", selector: { entity: { multiple: true, filter: { domain: "binary_sensor" } } } },
                { name: "attention_attribute", selector: { text: {} } },
            ],
        },
        {
            type: "expandable",
            name: "disks_section",
            flatten: true,
            schema: [
                {
                    name: "disks",
                    selector: {
                        object: {
                            multiple: true,
                            label_field: "name",
                            fields: {
                                name: { label: text("editor.disk_name"), selector: { text: {} } },
                                problem: {
                                    label: text("editor.disk_problem"),
                                    description: text("editor.disk_problem_helper"),
                                    selector: BINARY,
                                },
                                problem_attribute: { label: text("editor.disk_problem_attribute"), selector: { text: {} } },
                                temperature: { label: text("editor.disk_temperature"), selector: SENSOR },
                                self_test: { label: text("editor.disk_self_test"), selector: SENSOR },
                            },
                        },
                    },
                },
                { name: "mounts", selector: { entity: {} } },
                { name: "mounts_attribute", selector: { text: {} } },
            ],
        },
    ];
}

const TOP_SCHEMA = [{ name: "title", selector: { text: {} } }];

function schema(config: HostsOverviewCardConfig, text: (key: string) => string): unknown[] {
    return [
        {
            type: "expandable",
            name: "thresholds",
            schema: METRICS.flatMap((metric) =>
                (["warning", "critical"] as const).map((level) => ({
                    name: `${metric}_${level}`,
                    selector: { number: { min: 0, max: metric === "temperature" ? 150 : 100, mode: "box" } },
                })),
            ),
        },
        ...rowStepSchema(config, text),
        ...scrollIndicatorSchema(text),
    ];
}

const empty = (value: unknown) =>
    value === undefined || value === null || String(value).trim() === "" || (Array.isArray(value) && value.length === 0);

/** A machine with its empty fields and empty disk fields left out, the name first, as it reads in YAML. */
export function tidyMachine(machine: MachineConfig): MachineConfig {
    const kept = Object.fromEntries(Object.entries(machine).filter(([, value]) => !empty(value))) as Partial<MachineConfig>;
    if (kept.disks) {
        kept.disks = kept.disks
            .map((disk) => Object.fromEntries(Object.entries(disk).filter(([, value]) => !empty(value))) as DiskConfig)
            .filter((disk) => Object.keys(disk).length > 0);
        if (!kept.disks.length) delete kept.disks;
    }
    const { name, ...rest } = kept;
    return { name: name ?? "", ...rest };
}

/**
 * The machines with the guests of a host renamed from `from` to `to` following it, as guests name their host. Nothing moves
 * while the new name is empty, or while another machine still has the old one.
 */
export function renameHost(machines: MachineConfig[], index: number, from: string | undefined, to: string): MachineConfig[] {
    if (!from || !to || from === to || machines.some((machine, i) => i !== index && machine.name.trim() === from)) return machines;
    return machines.map((machine, i) => (i !== index && machine.parent?.trim() === from ? { ...machine, parent: to } : machine));
}

/** Thresholds at their defaults are left out, and the whole object when nothing is left. */
export function tidyThresholds(config: HostsOverviewCardConfig): HostsOverviewCardConfig {
    const tidied = { ...config };
    const kept = Object.fromEntries(
        Object.entries(config.thresholds ?? {}).filter(
            ([key, value]) => typeof value === "number" && DEFAULT_THRESHOLDS[key as keyof typeof DEFAULT_THRESHOLDS] !== value,
        ),
    );
    if (Object.keys(kept).length) tidied.thresholds = kept;
    else delete tidied.thresholds;
    return tidied;
}

@customElement("hosts-overview-card-editor")
export class HostsOverviewCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: HostsOverviewCardConfig = { type: "custom:hosts-overview-card" };
    /** The machine whose settings are open in the list, one at a time. */
    @state() private open?: number;
    /** A typed change waiting to go to Home Assistant, so the card isn't rebuilt on every key. */
    private pending?: number;
    /** Each machine's last name that wasn't empty, so its guests follow it through a name typed over from scratch. */
    private hostNames = new Map<number, string>();

    constructor() {
        super();
        // Leaving a text field sends what was typed in it, before a click on the dialog's save button lands. An event sent
        // once the editor has left the page would reach nobody.
        this.addEventListener("focusout", () => {
            if (this.pending !== undefined) this.send();
        });
    }

    public setConfig(config: HostsOverviewCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        const data = { ...this.config, thresholds: { ...DEFAULT_THRESHOLDS, ...this.config.thresholds } };
        const form = (schema: unknown[]) =>
            html`<ha-form
                .hass=${this.hass}
                .data=${scrollIndicatorData(rowStepData(data), DEFAULT_SCROLL_INDICATOR)}
                .schema=${schema}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
        return html`${form(TOP_SCHEMA)} ${this.machines()} ${form(schema(this.config, (key) => this.text(key)))}`;
    }

    private machines(): TemplateResult {
        const machines = this.config.machines ?? [];
        const row = (machine: MachineConfig, index: number) => {
            const open = this.open === index;
            const sub = machine.parent?.trim() ? this.text("editor.machine_on").replace("{name}", machine.parent) : "";
            return html`<div class="machine ${open ? "open" : ""}">
                    <button class="pick" @click=${() => (this.open = open ? undefined : index)}>
                        <span class="icon"><ha-icon icon=${machine.icon || "mdi:server"}></ha-icon></span>
                        <span class="text">
                            <b>${machine.name || this.text("editor.machine_new")}</b>
                            ${sub ? html`<small>${sub}</small>` : nothing}
                        </span>
                        <ha-icon class="chev" icon=${open ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>
                    </button>
                    <button
                        class="act"
                        title=${this.text("editor.machine_up")}
                        ?disabled=${index === 0}
                        @click=${() => this.move(index, -1)}
                    >
                        <ha-icon icon="mdi:arrow-up"></ha-icon>
                    </button>
                    <button
                        class="act"
                        title=${this.text("editor.machine_down")}
                        ?disabled=${index === machines.length - 1}
                        @click=${() => this.move(index, 1)}
                    >
                        <ha-icon icon="mdi:arrow-down"></ha-icon>
                    </button>
                    <button class="act" title=${this.text("editor.machine_remove")} @click=${() => this.removeMachine(index)}>
                        <ha-icon icon="mdi:delete-outline"></ha-icon>
                    </button>
                </div>
                ${open ? this.machineForm(machines, index) : nothing}`;
        };
        return html`<div class="machines">
            <div class="heading">${this.text("editor.machines")}<span>${machines.length}</span></div>
            ${machines.length ? machines.map(row) : html`<div class="none">${this.text("editor.machines_none")}</div>`}
            <button class="add" @click=${this.add}><ha-icon icon="mdi:plus"></ha-icon>${this.text("editor.machine_add")}</button>
        </div>`;
    }

    private machineForm(machines: MachineConfig[], index: number): TemplateResult {
        return html`<div class="machine-form">
            <ha-form
                .hass=${this.hass}
                .data=${{ parent: "", ...machines[index] }}
                .schema=${machineSchema(machines, index, (key) => this.text(key))}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${(event: CustomEvent<{ value: MachineConfig }>) => this.setMachine(index, event.detail.value)}
            ></ha-form>
        </div>`;
    }

    /** Writes a machine's settings. A host renamed takes its guests along, as they name it. */
    private setMachine(index: number, value: MachineConfig): void {
        const machines = [...(this.config.machines ?? [])];
        const before = machines[index]?.name.trim();
        if (before) this.hostNames.set(index, before);
        const after = tidyMachine(value);
        machines[index] = after;
        this.commit({ ...this.config, machines: renameHost(machines, index, this.hostNames.get(index), after.name.trim()) }, true);
    }

    private move(index: number, by: number): void {
        const machines = [...(this.config.machines ?? [])];
        const target = index + by;
        if (target < 0 || target >= machines.length) return;
        [machines[index], machines[target]] = [machines[target]!, machines[index]!];
        this.hostNames.clear();
        if (this.open === index) this.open = target;
        else if (this.open === target) this.open = index;
        this.commit({ ...this.config, machines });
    }

    private removeMachine(index: number): void {
        const machines = (this.config.machines ?? []).filter((_, i) => i !== index);
        this.hostNames.clear();
        if (this.open === index) this.open = undefined;
        else if (this.open !== undefined && this.open > index) this.open -= 1;
        this.commit({ ...this.config, machines });
    }

    private readonly add = (): void => {
        const machines = [...(this.config.machines ?? []), { name: this.text("editor.machine_new") }];
        this.open = machines.length - 1;
        this.commit({ ...this.config, machines });
    };

    private valueChanged(event: CustomEvent<{ value: HostsOverviewCardConfig }>): void {
        // The forms show the defaults. The machines are edited in their own list.
        this.commit({ ...event.detail.value, machines: this.config.machines }, true);
    }

    /** Tidies a configuration and hands it to Home Assistant. */
    private commit(value: HostsOverviewCardConfig, typed = false): void {
        const config: HostsOverviewCardConfig = tidyThresholds(tidyScrollIndicator(tidyRowStep({ ...value }), DEFAULT_SCROLL_INDICATOR));
        // An empty title is kept, as it hides the header. Only a title never set is left out.
        if (config.title == null) delete config.title;
        if (!config.machines?.length) delete config.machines;
        this.config = config;
        // A typed change goes once typing pauses, a click at once, along with anything typed before it.
        window.clearTimeout(this.pending);
        if (typed) this.pending = window.setTimeout(() => this.send(), TYPING_MS);
        else this.send();
    }

    private send(): void {
        window.clearTimeout(this.pending);
        this.pending = undefined;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private helper(name: string): string | undefined {
        const key = `editor.${name}_helper`;
        const helper = translate(this.language(), key);
        return helper === key ? undefined : helper;
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static styles = css`
        .machines {
            margin: 16px 0;
        }
        .heading {
            display: flex;
            justify-content: space-between;
            font-weight: 500;
            margin-bottom: 6px;
        }
        .heading span,
        .none {
            color: var(--secondary-text-color);
            font-weight: 400;
        }
        .machine {
            display: flex;
            align-items: center;
            border-radius: 8px;
        }
        .machine.open {
            background: var(--secondary-background-color);
            border-radius: 8px 8px 0 0;
        }
        button {
            font: inherit;
            color: inherit;
            background: none;
            border: 0;
            cursor: pointer;
        }
        button:disabled {
            cursor: default;
            opacity: 0.35;
        }
        .pick {
            flex: 1;
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 6px;
            text-align: left;
            border-radius: 8px;
        }
        .machine:not(.open) .pick:hover {
            background: var(--secondary-background-color);
        }
        .icon {
            flex: none;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            background: var(--secondary-background-color);
            color: var(--state-icon-color);
            --mdc-icon-size: 18px;
            line-height: 0;
        }
        .text {
            flex: 1;
            min-width: 0;
            display: flex;
            flex-direction: column;
        }
        .text b {
            font-weight: 500;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .text small {
            color: var(--secondary-text-color);
            font-size: 12px;
        }
        .chev,
        .act {
            color: var(--secondary-text-color);
        }
        .act {
            flex: none;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            --mdc-icon-size: 20px;
        }
        .act:not(:disabled):hover {
            background: var(--secondary-background-color);
            color: var(--primary-text-color);
        }
        .machine-form {
            background: var(--secondary-background-color);
            border-radius: 0 0 8px 8px;
            padding: 4px 12px 12px;
            margin-bottom: 6px;
        }
        .add {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            margin-top: 8px;
            padding: 6px 12px;
            border-radius: 999px;
            color: var(--primary-color);
            border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
            --mdc-icon-size: 18px;
        }
    `;
}

declare global {
    interface HTMLElementTagNameMap {
        "hosts-overview-card-editor": HostsOverviewCardEditor;
    }
}
