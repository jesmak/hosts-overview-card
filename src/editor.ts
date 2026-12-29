/**
 * The card's visual editor: its layout, title and the icon before it, the machines, each opening its own settings under
 * it, and the levels the metrics turn yellow and red at. The rows or height a card is held to where there is no layout
 * tab, and hiding the scrollbar, are set in YAML only.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { DEFAULT_ICON, DEFAULT_THRESHOLDS } from "./const";
import {
    editorList,
    editorListStyle,
    editorTools,
    helperOf,
    interactionsSection,
    layoutField,
    listRowsField,
    Typing,
} from "./editor-parts";
import type { ItemRow } from "./editor-parts";
import { heightStyle } from "./list-size";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { LAYOUTS, METRICS, asMeant } from "./types";
import type { DiskConfig, HostsOverviewCardConfig, MachineConfig } from "./types";

interface SchemaEntry {
    name: string;
}

const SENSOR = { entity: { filter: { domain: "sensor" } } };
const BINARY = { entity: { filter: { domain: "binary_sensor" } } };

export function machineSchema(machines: MachineConfig[], index: number, text: (key: string) => string): unknown[] {
    const own = machines[index]?.name.trim();
    // Only a machine that runs on no other can be a host, as the card nests one level deep.
    const hosts = machines.filter((m, i) => i !== index && !m.parent?.trim() && m.name.trim() && m.name.trim() !== own);
    // A host keeps its guests only while it runs on no other, so it is offered no parent, unless it has one to clear.
    const host = Boolean(own) && machines.some((m, i) => i !== index && m.parent?.trim() === own);
    const parent = {
        name: "parent",
        selector: {
            select: {
                mode: "dropdown",
                options: [{ value: "", label: "–" }, ...hosts.map((m) => ({ value: m.name.trim(), label: m.name }))],
            },
        },
    };
    return [
        { name: "name", required: true, selector: { text: {} } },
        { name: "icon", selector: { icon: {} } },
        ...(host && !machines[index]?.parent?.trim() ? [] : [parent]),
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
        interactionsSection(),
    ];
}

/** The layout, the title on a layout that has a header, and the icon, with its colour only while there is one. */
export function topSchema(line: boolean, icon: boolean, text: (key: string) => string): unknown[] {
    return [
        layoutField(LAYOUTS, text),
        ...(line ? [] : [{ name: "title", selector: { text: {} } }]),
        { name: "icon", selector: { icon: {} } },
        ...(icon ? [{ name: "icon_color", selector: { boolean: {} } }] : []),
    ];
}

/** Under the machines: the thresholds, and how tall the machines grow on a card that follows its content. */
export function bottomSchema(line: boolean, held: boolean): unknown[] {
    return [THRESHOLDS, ...(line ? [] : listRowsField(held))];
}

const THRESHOLDS = {
    type: "expandable",
    name: "thresholds",
    schema: METRICS.flatMap((metric) =>
        (["warning", "critical"] as const).map((level) => ({
            name: `${metric}_${level}`,
            selector: { number: { min: 0, max: metric === "temperature" ? 150 : 100, mode: "box" } },
        })),
    ),
};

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

/** Whether a machine other than the one at `index` has the name. */
function nameTaken(machines: MachineConfig[], index: number, name: string): boolean {
    return machines.some((machine, i) => i !== index && machine.name.trim() === name);
}

/**
 * The machines with the guests of a host renamed from `from` to `to` following it, as guests name their host. Nothing moves
 * while the new name is empty, or while another machine has either name.
 */
export function renameHost(machines: MachineConfig[], index: number, from: string | undefined, to: string): MachineConfig[] {
    if (!from || !to || from === to || nameTaken(machines, index, from) || nameTaken(machines, index, to)) return machines;
    return machines.map((machine, i) => (i !== index && machine.parent?.trim() === from ? { ...machine, parent: to } : machine));
}

/**
 * A configuration with its defaults and empty options left out: the default layout and icon, the icon's colour while on,
 * an empty list of machines, and the thresholds at their defaults. The title's field reports a cleared one as unset, so an
 * empty title is one written in YAML to have none, and is kept, as one of a space and an empty icon are.
 */
export function tidyConfig(config: HostsOverviewCardConfig): HostsOverviewCardConfig {
    const tidied = { ...config };
    const kept = Object.fromEntries(
        Object.entries(config.thresholds ?? {}).filter(
            ([key, value]) => typeof value === "number" && DEFAULT_THRESHOLDS[key as keyof typeof DEFAULT_THRESHOLDS] !== value,
        ),
    );
    if (Object.keys(kept).length) tidied.thresholds = kept;
    else delete tidied.thresholds;
    if (tidied.layout === LAYOUTS[0]) delete tidied.layout;
    if (tidied.title == null) delete tidied.title;
    if (tidied.icon == null || tidied.icon === DEFAULT_ICON) delete tidied.icon;
    if (tidied.icon_color !== false) delete tidied.icon_color;
    if (typeof tidied.list_rows !== "number") delete tidied.list_rows;
    if (!tidied.machines?.length) delete tidied.machines;
    return tidied;
}

@customElement("hosts-overview-card-editor")
export class HostsOverviewCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: HostsOverviewCardConfig = { type: "custom:hosts-overview-card" };
    /** The machine whose settings are open in the list, one at a time. */
    @state() private open?: number;
    /**
     * Each machine's last name that wasn't empty or another machine's, so its guests follow it through a name typed over
     * from scratch, and through another's name on the way to a longer one.
     */
    private hostNames = new Map<number, string>();
    private typing = new Typing(this, () => this.send());

    public setConfig(config: HostsOverviewCardConfig): void {
        this.config = asMeant(config);
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        const data = {
            ...this.config,
            layout: this.config.layout ?? LAYOUTS[0],
            icon: this.config.icon ?? DEFAULT_ICON,
            icon_color: this.config.icon_color ?? true,
            thresholds: { ...DEFAULT_THRESHOLDS, ...this.config.thresholds },
        };
        const line = this.config.layout === "line";
        const form = (schema: unknown[]) =>
            html`<ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${schema}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name === "icon" ? "card_icon" : entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
        const bottom = bottomSchema(line, heightStyle(this.config, "grid") !== "");
        const top = topSchema(line, data.icon !== "", (key) => this.text(key));
        return html`${form(top)} ${this.machines()} ${form(bottom)}`;
    }

    private machines(): TemplateResult {
        const machines = this.config.machines ?? [];
        const texts = {
            up: this.text("editor.machine_up"),
            down: this.text("editor.machine_down"),
            remove: this.text("editor.machine_remove"),
        };
        const row = (machine: MachineConfig, index: number): ItemRow => {
            const open = this.open === index;
            return {
                icon: machine.icon || DEFAULT_ICON,
                title: machine.name || this.text("editor.machine_new"),
                sub: machine.parent?.trim() ? this.text("editor.machine_on").replace("{name}", machine.parent) : "",
                open,
                toggle: () => (this.open = open ? undefined : index),
                tools: editorTools(
                    index,
                    machines.length,
                    texts,
                    (by) => this.move(index, by),
                    () => this.removeMachine(index),
                ),
                form: () => this.machineForm(machines, index),
            };
        };
        return editorList(
            machines.map(row),
            { heading: this.text("editor.machines"), none: this.text("editor.machines_none"), add: this.text("editor.machine_add") },
            this.add,
        );
    }

    private machineForm(machines: MachineConfig[], index: number): TemplateResult {
        return html`<ha-form
            .hass=${this.hass}
            .data=${{ parent: "", ...machines[index] }}
            .schema=${machineSchema(machines, index, (key) => this.text(key))}
            .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
            .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
            @value-changed=${(event: CustomEvent<{ value: MachineConfig }>) => this.setMachine(index, event.detail.value)}
        ></ha-form>`;
    }

    /** Writes a machine's settings. A host renamed takes its guests along, as they name it. */
    private setMachine(index: number, value: MachineConfig): void {
        const machines = [...(this.config.machines ?? [])];
        const before = machines[index]?.name.trim();
        if (before && !nameTaken(machines, index, before)) this.hostNames.set(index, before);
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
        // The forms show the defaults, so an icon that is gone was cleared. The machines are edited in their own list.
        this.commit({ ...event.detail.value, icon: event.detail.value.icon ?? "", machines: this.config.machines }, true);
    }

    /** Tidies a configuration and hands it to Home Assistant. */
    private commit(value: HostsOverviewCardConfig, typed = false): void {
        this.config = tidyConfig(value);
        this.typing.changed(typed);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private helper(name: string): string | undefined {
        return helperOf((key) => this.text(key), name, this.text("common.title"));
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static styles = editorListStyle;
}

declare global {
    interface HTMLElementTagNameMap {
        "hosts-overview-card-editor": HostsOverviewCardEditor;
    }
}
