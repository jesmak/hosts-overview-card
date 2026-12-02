/**
 * A dashboard card for the machines of a home network: a host with its guests nested under it and its memory split
 * between them, every machine's load, memory, disk, uptime, updates and mounts, and the health of their disks.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { CARD_VERSION, DEFAULT_SCROLL_INDICATOR } from "./const";
import "./editor";
import { ScrollFade, fadeStyles, scrollIndicator, validScrollIndicator } from "./fade";
import type { HomeAssistant } from "./hass";
import { gridMinRows, heightCardSize, heightStyle, validHeight } from "./height";
import { flagOf, machinesOf, memorySplit, watchedOf } from "./hosts";
import type { DiskView, MachineView, Machines, Reading } from "./hosts";
import { browserLanguage, translate } from "./localize/localize";
import { drawnScale, fillLimit, filledHeight, filledStyle, spareRoom, validRowStep } from "./rows";
import type { HostsOverviewCardConfig } from "./types";

console.info(
    `%c  HOSTS-OVERVIEW-CARD \n%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "hosts-overview-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/hosts-overview-card",
    preview: true,
});

/**
 * A held card's padding and border, its header and the gap under it, a host's name line in its frame and its first bar.
 * Measured live.
 */
const MINIMUM_PX = 26 + 19 + 10 + 58 + 22;

/** How many guests' colours the card has before it starts over. */
const GUEST_COLORS = 6;

const px = (value: string) => parseFloat(value) || 0;

/** The parts the card itself puts in its ha-card, one after another. */
const CARD_PARTS = [".hd", ".list", ".empty"].map((part) => `:scope > ${part}`).join(", ");

/** How far to move a glyph, as shares of the icon's size, so that its ink is in the middle of its 24-unit box. */
export function inkShift(box: { x: number; y: number; width: number; height: number }): [number, number] {
    return [(12 - box.x - box.width / 2) / 24, (12 - box.y - box.height / 2) / 24];
}

@customElement("hosts-overview-card")
export class HostsOverviewCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: HostsOverviewCardConfig;
    @state() private filled = 0;
    /** The pixels each line of machines grows by to fill the card's rows. */
    @state() private share = 0;
    /** The lines of machines the share was given to, as the last render drew them. */
    @state() private lines = 0;
    private tileLines = 0;
    private machines: Machines = { hosts: [], others: [] };
    private watched: string[] = [];
    private timer?: number;
    private frame?: number;
    private inkFrame?: number;
    private readonly inked = new WeakMap<HTMLElement, string>();
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());

    constructor() {
        super();
        new ScrollFade(
            this,
            () => (this.heightStyle() ? this.renderRoot.querySelectorAll<HTMLElement>(".list") : []),
            () => scrollIndicator(this.config ?? {}, DEFAULT_SCROLL_INDICATOR),
        );
    }

    public static getConfigElement(): HTMLElement {
        return document.createElement("hosts-overview-card-editor");
    }

    /** A machine for Home Assistant's own host, from its update entities, so the card shows something from the card picker. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        const updates = Object.keys(hass?.states ?? {}).filter((id) =>
            ["update.home_assistant_core_update", "update.home_assistant_operating_system_update"].includes(id),
        );
        return { machines: [{ name: "Home Assistant", icon: "mdi:home-assistant", ...(updates.length ? { updates } : {}) }] };
    }

    public setConfig(config: HostsOverviewCardConfig): void {
        if (
            !config ||
            (config.machines !== undefined && !Array.isArray(config.machines)) ||
            (config.machines ?? []).some(
                (machine) =>
                    !machine ||
                    typeof machine !== "object" ||
                    typeof machine.name !== "string" ||
                    (machine.parent !== undefined && typeof machine.parent !== "string") ||
                    (machine.updates !== undefined && !Array.isArray(machine.updates)) ||
                    (machine.attention !== undefined && !Array.isArray(machine.attention)) ||
                    (machine.disks !== undefined &&
                        (!Array.isArray(machine.disks) || machine.disks.some((disk) => !disk || typeof disk !== "object"))),
            ) ||
            (config.thresholds !== undefined &&
                (!config.thresholds ||
                    typeof config.thresholds !== "object" ||
                    Object.values(config.thresholds ?? {}).some((value) => value != null && !Number.isFinite(value))))
        ) {
            throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
        }
        if (!validHeight(config)) throw new Error(translate(browserLanguage(), "common.invalid_height"));
        if (!validRowStep(config)) throw new Error(translate(browserLanguage(), "common.invalid_row_step"));
        if (!validScrollIndicator(config)) throw new Error(translate(browserLanguage(), "common.invalid_scroll_indicator"));
        this.config = { ...config };
        this.watched = watchedOf(this.config);
    }

    public getCardSize(): number {
        const machines = (this.config?.machines ?? []).length;
        return heightCardSize(this.config ?? {}, 1 + machines * 2, MINIMUM_PX);
    }

    public getGridOptions(): Record<string, unknown> {
        return { columns: 12, min_columns: 12, rows: "auto", min_rows: gridMinRows(MINIMUM_PX) };
    }

    public connectedCallback(): void {
        super.connectedCallback();
        // The uptimes move on with the clock, not only with the states.
        this.timer = window.setInterval(() => this.requestUpdate(), 60_000);
        this.requestUpdate();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        window.clearInterval(this.timer);
        this.resizes?.disconnect();
        cancelAnimationFrame(this.frame ?? 0);
        cancelAnimationFrame(this.inkFrame ?? 0);
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        if (changed.size > 1 || !changed.has("hass")) return true;
        const old = changed.get("hass") as HomeAssistant | undefined;
        if (!old || !this.hass || old.locale !== this.hass.locale) return true;
        return this.watched.some((entity) => old.states[entity] !== this.hass!.states[entity]);
    }

    protected willUpdate(): void {
        if (this.hass && this.config) this.machines = machinesOf(this.hass, this.config);
    }

    protected updated(): void {
        const card = this.renderRoot.querySelector("ha-card");
        if (card) this.resizes?.observe(card);
        this.measureSoon();
        cancelAnimationFrame(this.inkFrame ?? 0);
        this.centreIcons(10);
    }

    /**
     * Material Design Icons draws some glyphs off the middle of their box (`mdi:router-network` sits 4 units low), so the
     * circles centre each glyph by its ink. The path is in `ha-icon`'s own shadow DOM and arrives once the icon has loaded.
     * Until then, or if Home Assistant changes that DOM, the icon stays where `ha-icon` puts it.
     */
    private centreIcons(tries: number): void {
        let waiting = false;
        for (const icon of this.renderRoot.querySelectorAll<HTMLElement>(".icon ha-icon")) {
            const path = icon.shadowRoot?.querySelector("ha-svg-icon")?.shadowRoot?.querySelector<SVGPathElement>("svg path");
            const glyph = path?.getAttribute("d");
            if (!path || !glyph || typeof path.getBBox !== "function") {
                waiting = true;
                continue;
            }
            if (this.inked.get(icon) === glyph) continue;
            const box = path.getBBox();
            if (!box.width || !box.height) continue;
            const [x, y] = inkShift(box);
            icon.style.translate = `calc(${x} * var(--mdc-icon-size)) calc(${y} * var(--mdc-icon-size))`;
            this.inked.set(icon, glyph);
        }
        if (waiting && tries > 0) this.inkFrame = requestAnimationFrame(() => this.centreIcons(tries - 1));
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => {
            this.packTiles();
            this.fillRows();
        });
    }

    /**
     * Lays the other machines out as masonry: each tile spans as many 1 px rows as it is tall, so the grid puts the next
     * tile under whichever column ends first instead of under the tallest tile of the row above.
     */
    private packTiles(): void {
        const tiles = this.renderRoot.querySelector<HTMLElement>(".tiles");
        if (!tiles || !tiles.clientWidth) {
            this.tileLines = 0;
            return;
        }
        const scale = drawnScale(tiles);
        const gap = px(getComputedStyle(tiles).columnGap);
        const items = [...tiles.children] as HTMLElement[];
        // A tile's own height, without what the last packing added to end it with the others.
        const heights = items.map(
            (tile) => tile.getBoundingClientRect().height / scale - px(tile.style.getPropertyValue("--hoc-tile-fill")),
        );
        items.forEach((tile, i) => (tile.style.gridRowEnd = `span ${Math.ceil(heights[i] + gap)}`));
        tiles.classList.add("packed");
        // The tiles' lines are the most tiles stacked in one column, and the last tile of each column grows to end with
        // the longest one.
        const top = tiles.getBoundingClientRect().top;
        const columns = new Map<number, { count: number; last: HTMLElement; end: number }>();
        items.forEach((tile, i) => {
            const end = (tile.getBoundingClientRect().top - top) / scale + heights[i];
            const column = columns.get(tile.offsetLeft);
            if (!column) columns.set(tile.offsetLeft, { count: 1, last: tile, end });
            else Object.assign(column, { count: column.count + 1 }, end > column.end ? { last: tile, end } : {});
        });
        const bottom = Math.max(0, ...[...columns.values()].map((column) => column.end));
        for (const tile of items) tile.style.removeProperty("--hoc-tile-fill");
        for (const { last, end } of columns.values())
            if (bottom - end >= 0.5) last.style.setProperty("--hoc-tile-fill", `${bottom - end}px`);
        this.tileLines = Math.max(0, ...[...columns.values()].map((column) => column.count));
    }

    /**
     * In a sections view whose rows are left automatic, the card takes the whole rows its content needs, or the half rows
     * with `row_step: half`, up to the limit of a card that grows up to one. Then every line of machines (a host, a stack
     * of tiles) grows by the same amount to fill them, so the room left over never gathers into one gap. A card held to a
     * height grows its lines the same way to fill it, and scrolls when its machines need more.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!card || !card.clientWidth) return;
        const scale = drawnScale(card);
        const limit = fillLimit(this.config ?? {}, this.layout, MINIMUM_PX);
        const held = !limit && Boolean(this.heightStyle());
        if (!limit && !held) {
            if (this.filled) this.filled = 0;
            if (this.share) this.share = 0;
            return;
        }
        const style = getComputedStyle(card);
        let content = px(style.borderTopWidth) + px(style.borderBottomWidth) + px(style.paddingTop) + px(style.paddingBottom);
        const parts = [...card.querySelectorAll<HTMLElement>(CARD_PARTS)];
        for (const part of parts) {
            const partStyle = getComputedStyle(part);
            // The list grows to whatever height the card is given, so its content is what counts.
            const inner = part.classList.contains("list") ? (part.firstElementChild as HTMLElement | null) : part;
            content += px(partStyle.marginTop) + (inner?.getBoundingClientRect().height ?? 0) / scale + px(partStyle.marginBottom);
        }
        content += Math.max(0, parts.length - 1) * px(style.rowGap);
        // What the last render gave the lines is not content.
        content -= this.share * this.lines;
        const lines = this.machines.hosts.length + this.tileLines;
        const filled = held ? 0 : filledHeight(content, this.config ?? {}, limit);
        const spare = spareRoom(held ? card.getBoundingClientRect().height / scale : filled, content);
        const share = lines ? spare / lines : 0;
        if (filled !== this.filled) this.filled = filled;
        if (share !== this.share) this.share = share;
        if (lines !== this.lines) this.lines = lines;
    }

    private heightStyle(): string {
        return heightStyle(this.config ?? {}, this.layout, MINIMUM_PX);
    }

    private cardStyle(): string {
        const style = filledStyle(this.config ?? {}, this.layout, MINIMUM_PX, this.filled);
        return [style, this.share ? `--hoc-line-share: ${this.share}px` : ""].filter(Boolean).join("; ");
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.config || !this.hass) return nothing;
        const { hosts, others } = this.machines;
        const held = Boolean(this.heightStyle());
        const titled = this.config.title !== "";
        const empty = !hosts.length && !others.length;
        return html`<ha-card class=${[held && "held", titled && "titled"].filter(Boolean).join(" ")} style=${this.cardStyle()}>
            ${titled ? this.header() : nothing}
            ${
                empty
                    ? html`<div class="empty">${this.text("common.no_machines")}</div>`
                    : html`<div class="list">
                          <div class="list-body">
                              ${hosts.map((host) => this.host(host))}
                              ${others.length ? html`<div class="tiles">${others.map((machine) => this.tile(machine))}</div>` : nothing}
                          </div>
                      </div>`
            }
        </ha-card>`;
    }

    private header(): TemplateResult {
        const all = [...this.machines.hosts, ...this.machines.others];
        const flags = all.flatMap((machine) => [machine, ...machine.guests]);
        const problems = flags.filter((m) => m.status === "down" || m.disks.some((disk) => disk.problem)).length;
        const pending = flags.filter((m) => m.updates.length > 0 || m.packages > 0).length;
        const title = this.config!.title ?? this.text("common.title");
        return html`<div class="hd">
            <div class="hd-title" title=${title}>${title}</div>
            ${
                problems
                    ? html`<span class="pill critical">${this.count("card.problems", problems)}</span>`
                    : html`<span class="pill ok">${this.text("card.all_ok")}</span>`
            }
            ${pending ? html`<span class="pill warning">${this.count("card.pending", pending)}</span>` : nothing}
        </div>`;
    }

    /** A host with its guests: its own lines, its memory split between them, a row per guest, its notices and every disk. */
    private host(host: MachineView): TemplateResult {
        const split = memorySplit(host);
        const all = [host, ...host.guests];
        const disks = all.flatMap((machine) => machine.disks.map((disk) => ({ machine, disk })));
        const colors = new Map(host.guests.map((guest, index) => [guest, `var(--hoc-color-${index % GUEST_COLORS})`]));
        return html`<section class="machine host flag-${flagOf(host)}">
            ${this.head(host)}
            ${
                host.status === "down"
                    ? nothing
                    : html`<div class="bars">
                          ${this.bar("cpu", host.cpu)} ${split ? nothing : this.bar("memory", host.memory)} ${this.bar("disk", host.disk)}
                          ${this.bar("swap", host.swap)}
                      </div>`
            }
            ${split && host.status !== "down" ? this.split(host, split, colors) : nothing}
            <div class="guests" role="table">
                <div class="guest heading" role="row">
                    <span role="columnheader">${this.text("card.guests")}</span>
                    <span role="columnheader">${this.text("card.cpu")}</span>
                    <span role="columnheader">${this.text("card.memory")}</span>
                    <span role="columnheader">${this.text("card.disk")}</span>
                </div>
                ${host.guests.map((guest) => this.guest(guest, colors.get(guest)!))}
            </div>
            ${this.mounts(all)} ${this.notices(all, host)} ${this.diskStrip(disks)}
        </section>`;
    }

    /** A machine's name line: its icon, its state, uptime, version and load, and its wake button. */
    private head(machine: MachineView): TemplateResult {
        const details = [this.statusText(machine), machine.version, machine.load !== undefined ? this.loadText(machine.load) : undefined]
            .concat(machine.temperature ? this.temperatureText(machine.temperature.value, machine.temperature.unit) : undefined)
            .filter(Boolean)
            .join(" · ");
        return html`<div class="head">
            <div
                class="who"
                role="button"
                tabindex="0"
                @click=${() => this.moreInfo(machine.entity)}
                @keydown=${(event: KeyboardEvent) => this.onKey(event, machine.entity)}
            >
                <span class="icon ${machine.status === "down" ? "down" : ""}"
                    ><ha-icon icon=${machine.icon ?? "mdi:server"}></ha-icon
                ></span>
                <span class="text">
                    <span class="name" title=${machine.name}>${machine.name}</span>
                    ${details ? html`<span class="sub" title=${details}>${details}</span>` : nothing}
                </span>
            </div>
            ${
                machine.wake
                    ? html`<button class="wake" @click=${() => this.wake(machine.wake!)} title=${this.text("card.wake")}>
                          <ha-icon icon="mdi:power"></ha-icon><span>${this.text("card.wake")}</span>
                      </button>`
                    : nothing
            }
        </div>`;
    }

    private statusText(machine: MachineView): string | undefined {
        if (machine.status === "down") return this.text("card.down");
        if (machine.booted !== undefined)
            return this.format(this.text("card.up_for"), { time: this.duration(Date.now() - machine.booted) });
        return machine.status === "up" ? this.text("card.up") : undefined;
    }

    private bar(metric: "cpu" | "memory" | "disk" | "swap", reading: Reading | undefined): TemplateResult | typeof nothing {
        if (!reading) return nothing;
        const amounts = reading.used !== undefined ? this.amounts(reading) : "";
        return html`<div class="bar">
            <span class="label">${this.text(`card.${metric}`)}</span>
            <span class="track"
                ><span class="fill ${reading.level}" style="width: ${Math.min(100, Math.max(1.5, reading.value))}%"></span
            ></span>
            <span class="value">${this.percent(reading.value)}${amounts ? html` <small class="amounts">${amounts}</small>` : nothing}</span>
        </div>`;
    }

    /** The host's memory in use, then a bar of what each guest is given and what is left, with a legend under it. */
    private split(host: MachineView, split: NonNullable<ReturnType<typeof memorySplit>>, colors: Map<MachineView, string>): TemplateResult {
        const total = host.memory?.total;
        const unit = host.memory?.unit ?? "";
        const given = split.shares.reduce((sum, s) => sum + s.share, 0);
        const amount = (share: number) =>
            total !== undefined ? `${this.number(share * total, 0)} ${unit}`.trim() : this.percent(share * 100);
        const line = host.memory
            ? this.format(this.text("card.memory_split"), {
                  used: this.percent(host.memory.value),
                  given:
                      total !== undefined
                          ? `${this.number(given * total, 0)}/${this.number(total, 0)} ${unit}`.trim()
                          : this.percent(given * 100),
              })
            : this.format(this.text("card.memory_given"), { given: this.percent(given * 100) });
        return html`<div class="split">
            <div class="split-line ${host.memory?.level ?? ""}">${line}</div>
            <div class="stack" aria-hidden="true">
                ${split.shares.map(
                    (s) =>
                        html`<span
                            class=${s.guest.status === "down" ? "down" : ""}
                            style="width: ${s.share * 100}%; background: ${colors.get(s.guest)}"
                            title=${s.guest.name}
                        ></span>`,
                )}
            </div>
            <div class="legend">
                ${split.shares.map((s) => html`<span><i style="background: ${colors.get(s.guest)}"></i>${s.guest.name} ${amount(s.share)}</span>`)}
                ${split.free > 0 ? html`<span><i class="free"></i>${this.format(this.text("card.free"), { amount: amount(split.free) })}</span>` : nothing}
            </div>
        </div>`;
    }

    private guest(guest: MachineView, color: string): TemplateResult {
        const down = guest.status === "down";
        const cell = (reading: Reading | undefined) =>
            html`<span role="cell" class="cell ${down || !reading ? "none" : reading.level}"
                >${down || !reading ? "–" : this.percent(reading.value)}</span
            >`;
        const marks = [
            guest.attention
                ? html`<ha-icon class="mark warning" icon="mdi:alert-circle-outline" title=${this.text("card.attention")}></ha-icon>`
                : nothing,
            guest.updates.length || guest.packages
                ? html`<ha-icon class="mark warning" icon="mdi:arrow-up-bold-circle-outline" title=${this.text("card.updates")}></ha-icon>`
                : nothing,
        ];
        return html`<div
            class="guest"
            role="row"
            tabindex="0"
            @click=${() => this.moreInfo(guest.entity)}
            @keydown=${(event: KeyboardEvent) => this.onKey(event, guest.entity)}
        >
            <span role="cell" class="gname">
                <i class="dot" style="background: ${color}"></i>
                <span class="ellipsis" title=${guest.name}>${guest.name}</span>
                ${down ? html`<span class="downmark">${this.text("card.down_short")}</span>` : marks}
            </span>
            ${cell(guest.cpu)} ${cell(guest.memory)} ${cell(guest.disk)}
        </div>`;
    }

    /** Each machine's mounts on one line, the fuller ones coloured. */
    private mounts(machines: MachineView[]): TemplateResult | typeof nothing {
        const lines = machines.filter((machine) => machine.mounts.length && machine.status !== "down");
        if (!lines.length) return nothing;
        const named = machines.length > 1;
        return html`<div class="mounts">
            ${lines.map(
                (machine) =>
                    html`<div class="mount-line">
                        ${named ? html`<span class="mount-who">${machine.name}</span>` : nothing}
                        ${machine.mounts.map(
                            (mount) =>
                                html`<span class="mount ${mount.reading.level}"
                                    >${mount.path}&nbsp;${this.percent(mount.reading.value)}</span
                                >`,
                        )}
                    </div>`,
            )}
        </div>`;
    }

    /** What waits on the machines: why one needs attention, then a chip per update, the packages and the attention. */
    private notices(machines: MachineView[], host?: MachineView): TemplateResult | typeof nothing {
        const named = (machine: MachineView, text: string) => (host && machine !== host ? `${machine.name} · ${text}` : text);
        const reasons = machines.flatMap((machine) => machine.reasons.map((reason) => named(machine, reason)));
        const chips = machines.flatMap((machine) => [
            ...machine.updates.map(
                (update) =>
                    html`<button class="chip warning" @click=${() => this.moreInfo(update.entity)}>
                        <ha-icon icon="mdi:arrow-up-bold-circle"></ha-icon
                        >${named(machine, [update.title, update.latest].filter(Boolean).join(" "))}
                    </button>`,
            ),
            ...(machine.packages
                ? [
                      html`<span class="chip ${machine.security ? "warning" : ""}">
                          <ha-icon icon="mdi:package-up"></ha-icon>${named(
                              machine,
                              machine.security
                                  ? this.count("card.packages_security", machine.packages, { security: machine.security })
                                  : this.count("card.packages", machine.packages),
                          )}
                      </span>`,
                  ]
                : []),
            ...(machine.attention && !machine.reasons.length
                ? [
                      html`<span class="chip warning"
                          ><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${named(machine, this.text("card.attention"))}</span
                      >`,
                  ]
                : []),
        ]);
        if (!reasons.length && !chips.length) return nothing;
        return html`${reasons.map((reason) => html`<div class="reason" title=${reason}>${reason}</div>`)}
        ${chips.length ? html`<div class="chips">${chips}</div>` : nothing}`;
    }

    /** Every disk as a chip with its temperature, then the problems of the disks that have them. */
    private diskStrip(disks: { machine: MachineView; disk: DiskView }[]): TemplateResult | typeof nothing {
        if (!disks.length) return nothing;
        const many = new Set(disks.map((d) => d.machine)).size > 1;
        return html`<div class="chips disks">
                ${disks.map(({ machine, disk }) => {
                    const tip = [many ? machine.name : undefined, disk.name, disk.selfTest ? this.selfTest(disk.selfTest) : undefined]
                        .filter(Boolean)
                        .join(" · ");
                    return html`<button
                        class="chip disk ${disk.problem ? "critical" : ""}"
                        title=${tip}
                        @click=${() => this.moreInfo(disk.entity)}
                    >
                        <i class="dot ${disk.problem ? "critical" : "ok"}"></i>${disk.name}${
                            disk.temperature
                                ? html`<span class="temp ${disk.temperature.level}"
                                      >${this.temperatureText(disk.temperature.value, disk.temperature.unit)}</span
                                  >`
                                : nothing
                        }
                    </button>`;
                })}
            </div>
            ${disks
                .filter(({ disk }) => disk.problem)
                .map(({ machine, disk }) => {
                    const line = [
                        many ? `${disk.name} (${machine.name})` : disk.name,
                        disk.problems.join(", ") || this.text("card.disk_problem"),
                    ].join(". ");
                    return html`<div class="problem" title=${line}>${line}</div>`;
                })}`;
    }

    /** A machine that runs on no other and runs none, in a small tile of its own. */
    private tile(machine: MachineView): TemplateResult {
        const down = machine.status === "down";
        return html`<section class="machine tile flag-${flagOf(machine)}">
            ${this.head(machine)}
            ${
                down
                    ? nothing
                    : html`<div class="bars">
                          ${this.bar("cpu", machine.cpu)} ${this.bar("memory", machine.memory)} ${this.bar("disk", machine.disk)}
                          ${this.bar("swap", machine.swap)}
                      </div>`
            }
            ${this.mounts([machine])} ${this.notices([machine])} ${this.diskStrip(machine.disks.map((disk) => ({ machine, disk })))}
        </section>`;
    }

    private amounts(reading: Reading): string {
        const digits = reading.total! >= 100 ? 0 : 1;
        return `${this.number(reading.used!, digits)}/${this.number(reading.total!, digits)} ${reading.unit ?? ""}`.trim();
    }

    private percent(value: number): string {
        return `${this.number(value, 0)} %`;
    }

    private number(value: number, digits: number): string {
        return new Intl.NumberFormat(this.language(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
    }

    private loadText(load: number): string {
        return this.format(this.text("card.load"), { load: this.number(load, 2) });
    }

    private temperatureText(value: number, unit = "°C"): string {
        return `${this.number(value, 0)}${unit.startsWith("°") ? unit : ` ${unit}`}`;
    }

    private duration(ms: number): string {
        const minutes = Math.max(0, Math.floor(ms / 60_000));
        if (minutes < 60) return this.format(this.text("card.minutes"), { count: minutes });
        const hours = Math.floor(minutes / 60);
        return hours < 48
            ? this.format(this.text("card.hours"), { count: hours })
            : this.format(this.text("card.days"), { count: Math.floor(hours / 24) });
    }

    private selfTest(time: number): string {
        const date = new Date(time).toLocaleDateString(this.language(), { day: "numeric", month: "numeric" });
        return this.format(this.text("card.self_test"), { date });
    }

    private wake(entity: string): void {
        void this.hass?.callService("button", "press", {}, { entity_id: entity });
    }

    private moreInfo(entityId: string | undefined): void {
        if (!entityId) return;
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    private onKey(event: KeyboardEvent, entityId: string | undefined): void {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        this.moreInfo(entityId);
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    /** A text with a count, from its `_one` form for one and its `_other` form for any other number. */
    private count(key: string, count: number, values: Record<string, string | number> = {}): string {
        return this.format(this.text(`${key}_${count === 1 ? "one" : "other"}`), { count, ...values });
    }

    private format(text: string, values: Record<string, string | number>): string {
        return Object.entries(values).reduce((result, [name, value]) => result.replaceAll(`{${name}}`, String(value)), text);
    }

    static get styles(): CSSResultGroup {
        return [
            fadeStyles,
            css`
                :host {
                    --hoc-ok: var(--success-color, #43a047);
                    --hoc-warning: var(--warning-color, #ffa600);
                    --hoc-critical: var(--error-color, #db4437);
                    --hoc-track: color-mix(in srgb, var(--secondary-text-color) 18%, transparent);
                    --hoc-tile: color-mix(in srgb, var(--secondary-text-color) 7%, transparent);
                    --hoc-color-0: var(--primary-color);
                    --hoc-color-1: var(--success-color, #43a047);
                    --hoc-color-2: #c792ea;
                    --hoc-color-3: var(--warning-color, #ffa600);
                    --hoc-color-4: #4dd0e1;
                    --hoc-color-5: #f48fb1;
                    /* What each line of machines grows by to fill the card's rows, in its padding. */
                    --hoc-line-share: 0px;
                }
                /* An icon's box takes the text's line height, and its glyph sits on the baseline at the bottom of it. */
                ha-icon {
                    line-height: 0;
                }
                ha-card {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    padding: 12px 12px 12px;
                    box-sizing: border-box;
                    transition: none;
                    container-type: inline-size;
                    justify-content: center;
                }
                ha-card.titled {
                    justify-content: space-between;
                }
                ha-card.held .list {
                    flex: 1 1 0;
                    min-height: 0;
                    overflow-y: auto;
                    scrollbar-width: thin;
                    scrollbar-gutter: stable;
                }
                ha-card.held .list-body {
                    padding-right: 6px;
                }
                .list-body {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    padding: 0;
                    cursor: pointer;
                    text-align: inherit;
                }
                .hd {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                }
                .hd-title {
                    flex: 1;
                    min-width: 0;
                    font-size: 16px;
                    font-weight: 600;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .pill {
                    flex: none;
                    font-size: 12px;
                    padding: 2px 9px;
                    border-radius: 999px;
                    white-space: nowrap;
                }
                .pill.ok,
                .chip.ok {
                    color: var(--hoc-ok);
                    background: color-mix(in srgb, var(--hoc-ok) 14%, transparent);
                }
                .pill.warning,
                .chip.warning {
                    color: var(--hoc-warning);
                    background: color-mix(in srgb, var(--hoc-warning) 15%, transparent);
                }
                .pill.critical,
                .chip.critical {
                    color: var(--hoc-critical);
                    background: color-mix(in srgb, var(--hoc-critical) 15%, transparent);
                }
                .empty {
                    color: var(--secondary-text-color);
                    text-align: center;
                }
                .machine {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    padding: calc(10px + var(--hoc-line-share) / 2) 12px;
                    border-radius: 12px;
                    background: var(--hoc-tile);
                    border: 1px solid transparent;
                    min-width: 0;
                }
                .machine.flag-warning {
                    border-color: color-mix(in srgb, var(--hoc-warning) 50%, transparent);
                }
                .machine.flag-critical {
                    border-color: var(--hoc-critical);
                    background: color-mix(in srgb, var(--hoc-critical) 8%, var(--hoc-tile));
                }
                .tiles {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
                    align-items: start;
                    gap: 10px;
                }
                .tiles.packed {
                    grid-auto-rows: 1px;
                    row-gap: 0;
                    /* Each tile's span takes the gap under it, the last one's too. */
                    margin-bottom: -10px;
                }
                .tiles > .tile {
                    padding-bottom: calc(10px + var(--hoc-line-share) / 2 + var(--hoc-tile-fill, 0px));
                }
                .head {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }
                .who {
                    flex: 1;
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    cursor: pointer;
                    border-radius: 8px;
                }
                .icon {
                    flex: none;
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    display: grid;
                    place-items: center;
                    color: var(--primary-color);
                    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
                    --mdc-icon-size: 20px;
                    line-height: 0;
                }
                .tile .icon {
                    width: 30px;
                    height: 30px;
                    --mdc-icon-size: 17px;
                }
                .icon.down {
                    color: var(--hoc-critical);
                    background: color-mix(in srgb, var(--hoc-critical) 15%, transparent);
                }
                .text {
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                }
                .name {
                    font-weight: 600;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .sub,
                .legend,
                .split-line,
                .mounts,
                .guest.heading {
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }
                /* Held, the card keeps its texts to one line, so its height depends on its width alone. */
                ha-card.held .sub,
                ha-card.held .reason,
                ha-card.held .problem {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .wake {
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    padding: 5px 10px;
                    border-radius: 10px;
                    font-size: 12px;
                    color: var(--primary-color);
                    background: color-mix(in srgb, var(--primary-color) 15%, transparent);
                    --mdc-icon-size: 16px;
                }
                /* The bars share one grid, so their tracks end at the same point whatever their values say. */
                .bars {
                    display: grid;
                    grid-template-columns: 40px 1fr auto;
                    gap: 6px 8px;
                    align-items: center;
                    font-size: 12px;
                }
                .bars:not(:has(.bar)) {
                    display: none;
                }
                .bar {
                    display: contents;
                }
                .bar .label {
                    color: var(--secondary-text-color);
                }
                .track {
                    height: 6px;
                    border-radius: 3px;
                    background: var(--hoc-track);
                    overflow: hidden;
                }
                .fill {
                    display: block;
                    height: 100%;
                    border-radius: 3px;
                }
                .fill.ok {
                    background: var(--hoc-ok);
                }
                .fill.warning {
                    background: var(--hoc-warning);
                }
                .fill.critical {
                    background: var(--hoc-critical);
                }
                .value {
                    text-align: right;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                .amounts {
                    color: var(--secondary-text-color);
                }
                .split {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }
                .split-line.warning {
                    color: var(--hoc-warning);
                }
                .split-line.critical {
                    color: var(--hoc-critical);
                }
                .stack {
                    display: flex;
                    height: 12px;
                    border-radius: 4px;
                    overflow: hidden;
                    background: var(--hoc-track);
                }
                .stack span {
                    height: 100%;
                }
                .stack span.down {
                    opacity: 0.35;
                }
                .legend {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 2px 12px;
                }
                .legend i {
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    border-radius: 2px;
                    margin-right: 4px;
                }
                .legend i.free {
                    background: var(--hoc-track);
                }
                .guests {
                    display: flex;
                    flex-direction: column;
                }
                .guest {
                    display: grid;
                    grid-template-columns: 1fr repeat(3, 48px);
                    gap: 6px;
                    align-items: center;
                    padding: 6px 0;
                    border-top: 1px solid var(--divider-color);
                    font-size: 13px;
                    cursor: pointer;
                }
                .guest.heading {
                    border-top: 0;
                    padding: 0 0 2px;
                    cursor: default;
                }
                .guest > :not(:first-child) {
                    text-align: right;
                    font-variant-numeric: tabular-nums;
                }
                .gname {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                }
                .ellipsis {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .dot {
                    flex: none;
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                }
                .dot.ok {
                    background: var(--hoc-ok);
                }
                .dot.critical {
                    background: var(--hoc-critical);
                }
                .mark {
                    flex: none;
                    --mdc-icon-size: 15px;
                }
                .mark.warning {
                    color: var(--hoc-warning);
                }
                .downmark {
                    flex: none;
                    font-size: 12px;
                    color: var(--hoc-critical);
                }
                .cell.ok {
                    color: var(--hoc-ok);
                }
                .cell.warning {
                    color: var(--hoc-warning);
                }
                .cell.critical {
                    color: var(--hoc-critical);
                }
                .cell.none {
                    color: var(--secondary-text-color);
                }
                .mounts {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                }
                .mount-line {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0 10px;
                }
                .mount-who {
                    color: var(--primary-text-color);
                }
                .mount.warning {
                    color: var(--hoc-warning);
                }
                .mount.critical {
                    color: var(--hoc-critical);
                }
                .reason {
                    font-size: 12px;
                    color: var(--hoc-warning);
                }
                .problem {
                    font-size: 12px;
                    color: var(--hoc-critical);
                }
                .chips {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 6px;
                }
                .chip {
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                    max-width: 100%;
                    padding: 3px 9px;
                    border-radius: 999px;
                    font-size: 12px;
                    background: var(--hoc-track);
                    --mdc-icon-size: 14px;
                }
                .chip.disk {
                    background: var(--hoc-track);
                    color: var(--primary-text-color);
                }
                .chip.disk.critical {
                    color: var(--hoc-critical);
                    background: color-mix(in srgb, var(--hoc-critical) 15%, transparent);
                }
                .temp {
                    color: var(--secondary-text-color);
                }
                .temp.warning {
                    color: var(--hoc-warning);
                }
                .temp.critical {
                    color: var(--hoc-critical);
                }
                .who:focus-visible,
                .guest:focus-visible,
                button:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 2px;
                }
                /* A card of 360 px or less leaves out the amounts beside the percentages, and the wake button its word. */
                @container (max-width: 336px) {
                    .amounts,
                    .wake span {
                        display: none;
                    }
                    .guest {
                        grid-template-columns: 1fr repeat(3, 42px);
                        gap: 4px;
                    }
                }
            `,
        ];
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "hosts-overview-card": HostsOverviewCard;
    }
}
