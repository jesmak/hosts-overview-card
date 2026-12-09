/**
 * A dashboard card for the machines of a home network: a host with its guests nested under it and its memory split
 * between them, every machine's load, memory, disk, uptime, updates and mounts, and the health of their disks. Besides
 * the full card, a compact row for each machine and a single line for them all.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import { CARD_VERSION } from "./const";
import "./editor";
import { ScrollFade, fadeStyles } from "./fade";
import { centreIcon } from "./glyph";
import type { HomeAssistant } from "./hass";
import { countsOf, flagOf, levelOfState, machinesOf, memorySplit, stateOf, watchedOf, worstFirst } from "./hosts";
import type { DiskView, Level, MachineState, MachineView, Machines, Reading } from "./hosts";
import {
    cardSize,
    filledHeights,
    gridRows,
    heightStyle,
    listHeight,
    removedOptions,
    rowsHeight,
    validHeight,
    validListRows,
    validRows,
    wholeRows,
} from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import { lineRest, lookHeader, lookLine, lookScroll, markBar, measureLine } from "./look";
import type { LineFit, LinePart } from "./look";
import { LAYOUTS } from "./types";
import type { HostsOverviewCardConfig, Layout } from "./types";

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

/** The least rows the card can be held to: the header and the first lines of a machine, or of the compact rows. */
const MIN_ROWS = 3;

/** Under this width of card its padding is 12 px rather than 16, as on every card. */
const NARROW_PX = 400;

/** A held card spreads less than a row of room over its lines of machines, and leaves more under them. */
const ROW_WITH_GAP_PX = 64;

/** Room for a measure read in fractions of a pixel, smaller than the 1/64 px a browser lays out in. */
const SLACK_PX = 0.01;

/** A state pill's padding at its sides and the gap before it, which its words need beside the name. */
const PILL_ROOM_PX = 2 * 8 + 8;

/** How many guests' colours the card has before it starts over. */
const GUEST_COLORS = 6;

const STATE_ICONS: Record<MachineState, string> = {
    down: "mdi:lan-disconnect",
    disk: "mdi:harddisk-remove",
    guest_down: "mdi:server-off",
    attention: "mdi:alert-circle-outline",
    updates: "mdi:arrow-up-bold-circle-outline",
};

const px = (value: string) => parseFloat(value) || 0;

/** How much smaller an element is drawn than laid out, as in a dialog's opening scale. 1 when it isn't drawn. */
function drawnScale(element: HTMLElement): number {
    return element.offsetWidth ? element.getBoundingClientRect().width / element.offsetWidth || 1 : 1;
}

/** Is the configuration's shape something the card can draw? */
function wellFormed(config: HostsOverviewCardConfig): boolean {
    const text = (value: unknown) => value === undefined || typeof value === "string";
    return (
        Boolean(config) &&
        text(config.title) &&
        text(config.icon) &&
        (config.hide_scrollbar == null || typeof config.hide_scrollbar === "boolean") &&
        (config.machines === undefined || Array.isArray(config.machines)) &&
        !(config.machines ?? []).some(
            (machine) =>
                !machine ||
                typeof machine !== "object" ||
                typeof machine.name !== "string" ||
                (machine.parent !== undefined && typeof machine.parent !== "string") ||
                (machine.updates !== undefined && !Array.isArray(machine.updates)) ||
                (machine.attention !== undefined && !Array.isArray(machine.attention)) ||
                (machine.disks !== undefined &&
                    (!Array.isArray(machine.disks) || machine.disks.some((disk) => !disk || typeof disk !== "object" || !text(disk.name)))),
        ) &&
        (config.thresholds === undefined ||
            (Boolean(config.thresholds) &&
                typeof config.thresholds === "object" &&
                !Object.values(config.thresholds ?? {}).some((value) => value != null && !Number.isFinite(value))))
    );
}

/** The share that grows the lines by `spare` in all, found by halving, as tiles grow by a share unevenly. */
export function shareFor(grown: (share: number) => number, spare: number): number {
    if (grown(spare) < spare - SLACK_PX) return 0;
    let low = 0;
    let high = spare;
    for (let step = 0; step < 24; step++) {
        const middle = (low + high) / 2;
        if (grown(middle) > spare) high = middle;
        else low = middle;
    }
    return low;
}

@customElement("hosts-overview-card")
export class HostsOverviewCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: HostsOverviewCardConfig;
    @state() private narrow = false;
    /** Whether the tiles stand two or more side by side, which leaves a wake button only its icon. */
    @state() private paired = false;
    /** The machines whose state pill is only its icon, as its words don't fit beside the whole name, by their keys. */
    @state() private iconic: ReadonlySet<string> = new Set();
    /** The whole rows the card fills on a sections view's automatic rows, in pixels, or 0. */
    @state() private filled = 0;
    /** The pixels each line of machines grows by to fill the card's rows. */
    @state() private share = 0;
    /** The most the machines take while the card follows its content and they reach `list_rows`, past which they scroll. */
    @state() private listMax = 0;
    /** How the line fits its width, as `measureLine()` measured it. */
    @state() private lineFit: LineFit = { rest: "words", label: true };
    /** Each column of tiles, as tall as it would be with no share, and how many tiles it holds. */
    private tileColumns: { natural: number; count: number }[] = [];
    private machines: Machines = { hosts: [], others: [] };
    private watched: string[] = [];
    private timer?: number;
    private frame?: number;
    private iconTimer?: number;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());

    constructor() {
        super();
        new ScrollFade(
            this,
            () => (this.held() ? this.renderRoot.querySelectorAll<HTMLElement>(".list") : []),
            () => (this.config?.hide_scrollbar === true ? "fade" : "both"),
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
        const language = browserLanguage();
        if (!wellFormed(config)) throw new Error(translate(language, "common.invalid_configuration"));
        const removed = removedOptions(config);
        if (removed.length) throw new Error(this.format(translate(language, "common.removed_options"), { options: removed.join(", ") }));
        if (config.layout != null && !LAYOUTS.includes(config.layout)) throw new Error(translate(language, "common.invalid_layout"));
        if (!validRows(config, MIN_ROWS)) throw new Error(this.format(translate(language, "common.invalid_rows"), { min: MIN_ROWS }));
        if (!validListRows(config)) throw new Error(translate(language, "common.invalid_list_rows"));
        if (!validHeight(config, MIN_ROWS)) {
            throw new Error(this.format(translate(language, "common.invalid_height"), { min: rowsHeight(MIN_ROWS) }));
        }
        this.config = { ...config };
        this.watched = watchedOf(this.config);
    }

    public getCardSize(): number {
        return this.kind() === "line" ? 2 : cardSize(this.config ?? {}, 4);
    }

    /**
     * Each layout has its own width: the full card a whole section, as its bars and table need it, the compact rows at
     * least three quarters of one and the line half. With no rows or height of its own the card follows its content, which
     * the layout tab calls automatic.
     */
    public getGridOptions(): Record<string, unknown> {
        const kind = this.kind();
        if (kind === "line") return { columns: 12, min_columns: 6, rows: 1, min_rows: 1, max_rows: 1 };
        const rows = gridRows(this.config ?? {});
        const columns = kind === "compact" ? { columns: 12, min_columns: 9 } : { columns: 12, min_columns: 12 };
        return { ...columns, min_rows: MIN_ROWS, ...(rows === undefined ? {} : { rows }) };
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
        window.clearTimeout(this.iconTimer);
        this.resizes?.disconnect();
        cancelAnimationFrame(this.frame ?? 0);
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
        // An update already queued still runs after the card has left the page, and must not start watching again.
        if (!this.isConnected) return;
        const card = this.renderRoot.querySelector("ha-card");
        if (card) this.resizes?.observe(card);
        this.measureSoon();
    }

    private kind(): Layout {
        return this.config?.layout ?? "full";
    }

    private held(): boolean {
        return this.kind() !== "line" && heightStyle(this.config ?? {}, this.layout) !== "";
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => {
            const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
            const width = card?.offsetWidth ?? 0;
            if (width > 0 && width < NARROW_PX !== this.narrow) {
                this.narrow = !this.narrow;
                return;
            }
            this.centreIcons();
            if (this.kind() === "line") {
                const fit = measureLine(this.renderRoot, this.lineFit);
                if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) this.lineFit = fit;
                return;
            }
            markBar(this, this.renderRoot.querySelector<HTMLElement>(".look-scroll"));
            if (this.fitPills()) return;
            this.packTiles();
            this.fillRows();
        });
    }

    /** Home Assistant loads icons on its own time, so those not there yet are tried again for a few seconds. */
    private centreIcons(tries = 25): void {
        window.clearTimeout(this.iconTimer);
        let missing = false;
        for (const icon of this.renderRoot.querySelectorAll<HTMLElement>("ha-icon.centred")) {
            if (!icon.style.translate && !centreIcon(icon)) missing = true;
        }
        if (missing && tries) this.iconTimer = window.setTimeout(() => this.centreIcons(tries - 1), 200);
    }

    /**
     * A state pill keeps its words while they fit beside the whole name, and is its icon otherwise. Each line is measured
     * with the name's whole text and the words laid out on one line, whichever is drawn, so the choice never flips back
     * and forth. True when the choice changed, as the card then renders again before it fills its rows.
     */
    private fitPills(): boolean {
        const iconic = new Set<string>();
        for (const line of this.renderRoot.querySelectorAll<HTMLElement>(".name-line")) {
            const name = line.querySelector<HTMLElement>(".name");
            const words = line.querySelector<HTMLElement>(".state-words");
            if (!name || !words || !line.clientWidth) continue;
            if (name.scrollWidth + words.offsetWidth + PILL_ROOM_PX > line.clientWidth + SLACK_PX) iconic.add(line.dataset.key ?? "");
        }
        const same = iconic.size === this.iconic.size && [...iconic].every((key) => this.iconic.has(key));
        if (!same) this.iconic = iconic;
        return !same;
    }

    /**
     * Lays the tiles out as masonry: each spans as many 1 px rows as it is tall, so the grid puts the next tile under
     * whichever column ends first instead of under the tallest tile of the row above. The last tile of each column grows
     * to end with the longest one.
     */
    private packTiles(): void {
        const tiles = this.renderRoot.querySelector<HTMLElement>(".tiles");
        if (!tiles || !tiles.clientWidth) {
            this.tileColumns = [];
            return;
        }
        const scale = drawnScale(tiles);
        const gap = px(getComputedStyle(tiles).columnGap);
        const items = [...tiles.children] as HTMLElement[];
        // A tile's own height, without what the last packing added to end it with the others.
        const heights = items.map(
            (tile) => tile.getBoundingClientRect().height / scale - px(tile.style.getPropertyValue("--hoc-tile-fill")),
        );
        items.forEach((tile, i) => (tile.style.gridRowEnd = `span ${Math.ceil(heights[i]! + gap)}`));
        tiles.classList.add("packed");
        const top = tiles.getBoundingClientRect().top;
        const columns = new Map<number, { count: number; last: HTMLElement; end: number; natural: number }>();
        items.forEach((tile, i) => {
            const end = (tile.getBoundingClientRect().top - top) / scale + heights[i]!;
            // A tile's bottom padding holds the whole share.
            const natural = heights[i]! - this.share;
            const column = columns.get(tile.offsetLeft);
            if (!column) columns.set(tile.offsetLeft, { count: 1, last: tile, end, natural });
            else
                Object.assign(
                    column,
                    { count: column.count + 1, natural: column.natural + gap + natural },
                    end > column.end ? { last: tile, end } : {},
                );
        });
        const bottom = Math.max(0, ...[...columns.values()].map((column) => column.end));
        for (const tile of items) tile.style.removeProperty("--hoc-tile-fill");
        for (const { last, end } of columns.values()) {
            if (bottom - end >= 0.5) last.style.setProperty("--hoc-tile-fill", `${bottom - end}px`);
        }
        this.tileColumns = [...columns.values()].map(({ natural, count }) => ({ natural, count }));
        const paired = columns.size > 1;
        if (paired !== this.paired) this.paired = paired;
    }

    /**
     * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows, and
     * its machines take no more than `list_rows` and scroll past it. Held to rows or a height, it is that tall and its
     * machines scroll. Either way the room left over, less than a row, is shared between the lines of machines (a host, a
     * stack of tiles, a compact row), so it never gathers into one gap, unless they scroll, when it goes to the scroller. A
     * held card with a row or more to spare leaves it under its machines.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const list = card?.querySelector<HTMLElement>(":scope > .list");
        if (!card || !card.offsetWidth) return;
        const held = this.held();
        const scale = drawnScale(card);
        const grown = this.grownBy();
        // The list grows to whatever height a held card gives it, so its content is what counts, less what the last render
        // gave the lines. Its height, not its bottom, as it may be scrolled.
        const natural = list ? (list.firstElementChild ?? list).getBoundingClientRect().height / scale - grown(this.share) : 0;
        const most = !held && list && this.config?.list_rows ? listHeight(this.config) : Infinity;
        if (!held && this.layout !== "grid") {
            if (this.filled) this.filled = 0;
            if (this.share) this.share = 0;
            const max = natural > most ? most : 0;
            if (Math.abs(max - this.listMax) > SLACK_PX) this.listMax = max;
            return;
        }
        const style = getComputedStyle(card);
        const top = card.getBoundingClientRect().top;
        const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
        if (natural > most) {
            const fill = filledHeights((list!.getBoundingClientRect().top - top) / scale + foot, natural, most);
            if (fill.card !== this.filled) this.filled = fill.card;
            if (Math.abs(fill.list! - this.listMax) > SLACK_PX) this.listMax = fill.list!;
            if (this.share) this.share = 0;
            return;
        }
        if (this.listMax) this.listMax = 0;
        const end = list ? (list.firstElementChild ?? list) : card.querySelector(":scope > .message");
        const bottom = end ? end.getBoundingClientRect().bottom : top;
        const content = (bottom - top) / scale + foot - (list ? grown(this.share) : 0);
        const filled = held ? 0 : wholeRows(content - SLACK_PX);
        let spare = held ? card.offsetHeight - content : filled - content;
        if (held && spare >= ROW_WITH_GAP_PX) spare = 0;
        if (filled !== this.filled) this.filled = filled;
        const share = list && spare > 0 ? shareFor(grown, spare) : 0;
        if (Math.abs(share - this.share) > SLACK_PX) this.share = share;
    }

    /**
     * How much the list grows when each line of machines grows by a share. A host or a compact row grows by all of it.
     * Tiles stand in columns that end together, so they grow by however much the tallest column then is taller.
     */
    private grownBy(): (share: number) => number {
        if (this.kind() === "compact") {
            const rows = this.compactRows();
            return (share) => rows * share;
        }
        const hosts = this.machines.hosts.length;
        const columns = this.tileColumns;
        const tallest = Math.max(0, ...columns.map((column) => column.natural));
        return (share) => hosts * share + Math.max(tallest, ...columns.map((column) => column.natural + column.count * share)) - tallest;
    }

    private compactRows(): number {
        return [...this.machines.hosts, ...this.machines.others].reduce((sum, machine) => sum + 1 + machine.guests.length, 0);
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.config || !this.hass) return nothing;
        const kind = this.kind();
        if (kind === "line") return this.renderLine();
        const { hosts, others } = this.machines;
        const empty = !hosts.length && !others.length;
        const classes = [this.held() ? "held" : "follows", this.listMax ? "capped" : "", this.narrow ? "narrow" : "", kind]
            .filter(Boolean)
            .join(" ");
        const share = this.share ? `--hoc-line-share: ${this.share}px` : "";
        const filled = this.filled && !this.held() ? `min-height: ${this.filled}px` : "";
        const style = [heightStyle(this.config, this.layout), filled, share].filter(Boolean).join("; ");
        return html`<ha-card class=${classes} style=${style}>
            ${this.header()}
            ${
                empty
                    ? html`<div class="message">${this.text("common.no_machines")}</div>`
                    : html`<div class="list look-scroll" style=${this.listMax ? `max-height: ${this.listMax}px` : ""}>
                          ${kind === "compact" ? this.compact() : this.full()}
                      </div>`
            }
        </ha-card>`;
    }

    /** The title or none, a space being none in the editor. */
    private cardTitle(): string {
        return (this.config!.title ?? this.text("common.title")).trim();
    }

    /** The header row: the icon in a disc of the card's state, the title, and the counts of what is broken and what waits. */
    private header(): TemplateResult {
        const { problems, waiting } = countsOf(this.machines);
        const title = this.cardTitle();
        const level: Level = problems ? "critical" : waiting ? "warning" : "ok";
        const any = this.machines.hosts.length + this.machines.others.length > 0;
        return html`<div class="look-header">
            ${this.config!.icon ? html`<span class="look-disc ${level === "ok" ? "" : level}">${this.icon(this.config!.icon)}</span>` : nothing}
            <div class="look-title" title=${title}>${title}</div>
            ${problems ? html`<span class="pill critical">${this.count("card.problems", problems)}</span>` : nothing}
            ${waiting ? html`<span class="pill warning">${this.count("card.waiting", waiting)}</span>` : nothing}
            ${!problems && !waiting && any ? html`<span class="pill">${this.text("card.all_ok")}</span>` : nothing}
        </div>`;
    }

    private full(): TemplateResult {
        const { hosts, others } = this.machines;
        return html`<div class="machines">
            ${hosts.map((host, index) => this.host(host, `h${index}`))}
            ${
                others.length
                    ? html`<div class="tiles ${this.paired ? "paired" : ""}">
                          ${others.map((machine, index) => this.tile(machine, `t${index}`))}
                      </div>`
                    : nothing
            }
        </div>`;
    }

    /** A host with its guests: its own lines, its memory split between them, a row per guest, its notices and every disk. */
    private host(host: MachineView, key: string): TemplateResult {
        const split = memorySplit(host);
        const all = [host, ...host.guests];
        const disks = all.flatMap((machine) => machine.disks.map((disk) => ({ machine, disk })));
        const colors = new Map(host.guests.map((guest, index) => [guest, `var(--hoc-color-${index % GUEST_COLORS})`]));
        const down = host.status === "down";
        return html`<section class="panel host ${flagOf(host) === "critical" ? "broken" : ""}">
            ${this.head(host, key, false)}
            ${down ? nothing : html`${this.bars(host, Boolean(split))} ${split ? this.split(host, split, colors) : nothing}`}
            <div class="guests" role="table">
                <div class="guest heading" role="row">
                    <span role="columnheader">${this.text("card.guests")}</span>
                    <span role="columnheader">${this.text("card.cpu")}</span>
                    <span role="columnheader">${this.text("card.memory")}</span>
                    <span role="columnheader">${this.text("card.disk")}</span>
                </div>
                ${host.guests.map((guest) => this.guest(guest, colors.get(guest)!))}
            </div>
            ${this.mounts(all)} ${this.notices(all, host)} ${this.diskChips(disks)}
        </section>`;
    }

    /** A machine that runs on no other and runs none, in a tile of its own. */
    private tile(machine: MachineView, key: string): TemplateResult {
        return html`<section class="panel tile ${flagOf(machine) === "critical" ? "broken" : ""}">
            ${this.head(machine, key, this.paired)} ${machine.status === "down" ? nothing : this.bars(machine, false)}
            ${this.mounts([machine])} ${this.notices([machine])} ${this.diskChips(machine.disks.map((disk) => ({ machine, disk })))}
        </section>`;
    }

    /**
     * A machine's name line: its icon in a disc of its state, its name with its state's pill right after it, and under them
     * its uptime, version, load and temperature, or when it was last reached. Its wake button at the end.
     */
    private head(machine: MachineView, key: string, iconWake: boolean): TemplateResult {
        const machineState = stateOf(machine);
        const level = levelOfState(machineState);
        const sub = this.subText(machine);
        const wake = this.text("card.wake");
        const iconic = this.iconic.has(key);
        const words = machineState ? this.text(`card.state_${machineState}`) : "";
        return html`<div class="head">
            <div
                class="who"
                role="button"
                tabindex="0"
                aria-label=${[machine.name, words].filter(Boolean).join(", ")}
                @click=${() => this.moreInfo(machine.entity)}
                @keydown=${(event: KeyboardEvent) => this.onKey(event, machine.entity)}
            >
                <span class="look-disc ${level === "ok" ? "" : level}">${this.icon(machine.icon ?? "mdi:server")}</span>
                <span class="text">
                    <span class="name-line" data-key=${key}>
                        <span class="name" title=${machine.name}>${machine.name}</span>
                        ${
                            machineState
                                ? html`<span class="pill state ${level} ${iconic ? "iconic" : ""}" title=${words}
                                      ><span class="state-words">${words}</span
                                      >${iconic ? this.icon(STATE_ICONS[machineState]) : nothing}</span
                                  >`
                                : nothing
                        }
                    </span>
                    ${sub ? html`<span class="sub" title=${sub}>${sub}</span>` : nothing}
                </span>
            </div>
            ${
                machine.wake
                    ? html`<button
                          class="wake ${iconWake ? "icon-only" : ""}"
                          title=${wake}
                          aria-label=${wake}
                          @click=${() => this.press(machine.wake!)}
                      >
                          <ha-icon icon="mdi:power"></ha-icon>${iconWake ? nothing : html`<span>${wake}</span>`}
                      </button>`
                    : nothing
            }
        </div>`;
    }

    private subText(machine: MachineView): string {
        if (machine.status === "down") {
            return machine.since === undefined
                ? this.text("card.down")
                : this.format(this.text("card.last_reached"), { time: this.duration(Date.now() - machine.since) });
        }
        const up =
            machine.booted !== undefined
                ? this.format(this.text("card.up_for"), { time: this.duration(Date.now() - machine.booted) })
                : machine.status === "up"
                  ? this.text("card.up")
                  : undefined;
        const temperature = machine.temperature ? this.temperatureText(machine.temperature.value, machine.temperature.unit) : undefined;
        return [up, machine.version, machine.load !== undefined ? this.loadText(machine.load) : undefined, temperature]
            .filter(Boolean)
            .join(" · ");
    }

    private bars(machine: MachineView, split: boolean): TemplateResult | typeof nothing {
        const bars = [
            this.bar("cpu", machine.cpu),
            split ? nothing : this.bar("memory", machine.memory),
            this.bar("disk", machine.disk),
            this.bar("swap", machine.swap),
        ];
        return bars.some((bar) => bar !== nothing) ? html`<div class="bars">${bars}</div>` : nothing;
    }

    private bar(metric: "cpu" | "memory" | "disk" | "swap", reading: Reading | undefined): TemplateResult | typeof nothing {
        if (!reading) return nothing;
        const amounts = reading.used !== undefined ? this.amounts(reading) : "";
        return html`<span class="label">${this.text(`card.${metric}`)}</span>
            <span class="track"
                ><span class="fill ${reading.level}" style="width: ${Math.min(100, Math.max(1.5, reading.value))}%"></span
            ></span>
            <span class="value"
                ><span class=${reading.level}>${this.percent(reading.value)}</span
                >${amounts ? html` <small class="amounts">${amounts}</small>` : nothing}</span
            >`;
    }

    /** The host's memory in use, then a bar of what each guest is given and what is left, with a legend under it. */
    private split(host: MachineView, split: NonNullable<ReturnType<typeof memorySplit>>, colors: Map<MachineView, string>): TemplateResult {
        const total = host.memory?.total;
        const unit = host.memory?.unit ?? "";
        const given = split.shares.reduce((sum, s) => sum + s.share, 0);
        const amount = (share: number) =>
            total !== undefined ? `${this.number(share * total, 0)} ${unit}`.trim() : this.percent(share * 100);
        const givenText =
            total !== undefined ? `${this.number(given * total, 0)}/${this.number(total, 0)} ${unit}`.trim() : this.percent(given * 100);
        const line = host.memory
            ? html`<span class=${host.memory.level}
                      >${this.format(this.text("card.memory_used"), { used: this.percent(host.memory.value) })}</span
                  >${this.format(this.text("card.memory_split"), { given: givenText })}`
            : this.format(this.text("card.memory_given"), { given: this.percent(given * 100) });
        return html`<div class="split">
            <div class="split-line">${line}</div>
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
            down || !reading
                ? html`<span role="cell" class="none">–</span>`
                : html`<span role="cell" class=${reading.level}>${this.percent(reading.value)}</span>`;
        const marks = down
            ? html`<span class="downmark">${this.text("card.down_short")}</span>`
            : html`${guest.disks.some((disk) => disk.problem) ? this.mark("mdi:harddisk-remove", this.text("card.state_disk"), "critical") : nothing}
              ${guest.attention ? this.mark("mdi:alert-circle-outline", this.text("card.attention"), "warning") : nothing}
              ${guest.updates.length || guest.packages ? this.mark("mdi:arrow-up-bold-circle-outline", this.text("card.updates"), "warning") : nothing}`;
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
                ${marks}
            </span>
            ${cell(guest.cpu)} ${cell(guest.memory)} ${cell(guest.disk)}
        </div>`;
    }

    private mark(icon: string, title: string, tone: Level, extra = ""): TemplateResult {
        return html`<ha-icon class="mark ${tone} ${extra}" icon=${icon} title=${title} aria-label=${title}></ha-icon>`;
    }

    /** Each machine's mounts, every mount whole on its line, the fuller ones coloured. */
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
                                html`<span class="mount"
                                    >${mount.path} <b class=${mount.reading.level}>${this.percent(mount.reading.value)}</b></span
                                >`,
                        )}
                    </div>`,
            )}
        </div>`;
    }

    /** What waits on the machines: why one needs attention, then a pill per update, the packages and the attention. */
    private notices(machines: MachineView[], host?: MachineView): TemplateResult | typeof nothing {
        const named = (machine: MachineView, text: string) => (host && machine !== host ? `${machine.name} · ${text}` : text);
        const reasons = machines.flatMap((machine) => machine.reasons.map((reason) => named(machine, reason)));
        const chips = machines.flatMap((machine) => [
            ...machine.updates.map(
                (update) =>
                    html`<button class="chip warning" @click=${() => this.moreInfo(update.entity)}>
                        <ha-icon icon="mdi:arrow-up-bold-circle"></ha-icon
                        ><span class="ellipsis">${named(machine, [update.title, update.latest].filter(Boolean).join(" "))}</span>
                    </button>`,
            ),
            ...(machine.packages
                ? [
                      html`<span class="chip shown ${machine.security ? "warning" : ""}">
                          <ha-icon icon="mdi:package-up"></ha-icon
                          ><span class="ellipsis"
                              >${named(
                                  machine,
                                  machine.security
                                      ? this.count("card.packages_security", machine.packages, { security: machine.security })
                                      : this.count("card.packages", machine.packages),
                              )}</span
                          >
                      </span>`,
                  ]
                : []),
            ...(machine.attention && !machine.reasons.length
                ? [
                      html`<span class="chip shown warning"
                          ><ha-icon icon="mdi:alert-circle-outline"></ha-icon
                          ><span class="ellipsis">${named(machine, this.text("card.attention"))}</span></span
                      >`,
                  ]
                : []),
        ]);
        if (!reasons.length && !chips.length) return nothing;
        return html`${reasons.map((reason) => html`<div class="reason" title=${reason}>${reason}</div>`)}
        ${chips.length ? html`<div class="chips">${chips}</div>` : nothing}`;
    }

    /** Every disk as a pill with its temperature, then the problems of the disks that have them. */
    private diskChips(disks: { machine: MachineView; disk: DiskView }[]): TemplateResult | typeof nothing {
        if (!disks.length) return nothing;
        const many = new Set(disks.map((d) => d.machine)).size > 1;
        return html`<div class="chips">
                ${disks.map(({ machine, disk }) => {
                    const tip = [many ? machine.name : undefined, disk.name, disk.selfTest ? this.selfTest(disk.selfTest) : undefined]
                        .filter(Boolean)
                        .join(" · ");
                    return html`<button
                        class="chip disk ${disk.problem ? "critical" : ""}"
                        title=${tip}
                        @click=${() => this.moreInfo(disk.entity)}
                    >
                        <span class="ellipsis">${disk.name}</span>${
                            disk.temperature
                                ? html`<span class="temp ${disk.problem ? "" : disk.temperature.level}"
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

    /**
     * The compact layout: a row a machine under one heading. A host and its guests share a panel, the guests on a line down
     * its side, and the machines of their own share one more.
     */
    private compact(): TemplateResult {
        const { hosts, others } = this.machines;
        const group = (machines: MachineView[], broken = false) =>
            html`<div class="group ${broken ? "broken" : ""}" role="rowgroup">
                ${machines.flatMap((machine) => [this.compactRow(machine, false), ...machine.guests.map((guest) => this.compactRow(guest, true))])}
            </div>`;
        return html`<div class="rows" role="table">
            <div class="row heading" role="row">
                <span role="columnheader" class="row-name"></span>
                <span role="columnheader">${this.text("card.cpu")}</span>
                <span role="columnheader">${this.text("card.memory")}</span>
                <span role="columnheader" class="disk-column">${this.text("card.disk")}</span>
            </div>
            ${hosts.map((host) => group([host], flagOf(host) === "critical"))} ${others.length ? group(others) : nothing}
        </div>`;
    }

    private compactRow(machine: MachineView, guest: boolean): TemplateResult {
        const down = machine.status === "down";
        // A host's icon takes its guests' state too, as their rows sit under it. A guest's row says only its own.
        const level = guest ? levelOfState(stateOf({ ...machine, guests: [] })) : flagOf(machine);
        const cell = (reading: Reading | undefined, extra = "") =>
            !reading
                ? html`<span role="cell" class="num none ${extra}">–</span>`
                : html`<span role="cell" class="num ${reading.level} ${extra}">${this.percent(reading.value)}</span>`;
        const disk = machine.disks.find((item) => item.problem);
        const marks: [string, string, Level][] = down
            ? []
            : [
                  ...(disk
                      ? [["mdi:harddisk-remove", `${this.text("card.state_disk")} · ${disk.name}`, "critical"] as [string, string, Level]]
                      : []),
                  ...(machine.attention
                      ? [["mdi:alert-circle-outline", this.text("card.attention"), "warning"] as [string, string, Level]]
                      : []),
                  ...(machine.updates.length || machine.packages
                      ? [["mdi:arrow-up-bold-circle-outline", this.text("card.updates"), "warning"] as [string, string, Level]]
                      : []),
              ];
        // A narrow card shows the worst mark alone, with every reason in its tooltip.
        const all = marks.map(([, title]) => title).join(", ");
        const metrics = machine.cpu || machine.memory || machine.disk;
        const words = down
            ? machine.since === undefined
                ? this.text("card.state_down")
                : this.format(this.text("card.down_for"), { time: this.duration(Date.now() - machine.since) })
            : !metrics && machine.status === "up"
              ? this.text("card.up")
              : undefined;
        return html`<div
            class="row ${guest ? "guest-row" : ""} ${words !== undefined || !metrics ? "worded" : ""}"
            role="row"
            tabindex="0"
            @click=${() => this.moreInfo(machine.entity)}
            @keydown=${(event: KeyboardEvent) => this.onKey(event, machine.entity)}
        >
            <span role="cell" class="row-name">
                ${guest ? nothing : html`<span class="row-icon ${level}">${this.icon(machine.icon ?? "mdi:server")}</span>`}
                <span class="ellipsis" title=${machine.name}>${machine.name}</span>
                ${
                    marks.length
                        ? html`<span class="marks">
                              ${marks.map(([icon, title, tone]) => this.mark(icon, title, tone, "wide-mark"))}
                              ${this.mark(marks[0]![0], all, marks[0]![2], "narrow-mark")}
                          </span>`
                        : nothing
                }
            </span>
            ${
                words !== undefined || !metrics
                    ? html`<span role="cell" class="row-words ${down ? "critical" : ""}">${words ?? ""}</span>`
                    : html`${cell(machine.cpu)} ${cell(machine.memory)} ${cell(machine.disk, "disk-column")}`
            }
        </div>`;
    }

    /** The line layout: the card's state in a disc, the worst machine's state in words, and the counts after it. */
    private renderLine(): TemplateResult {
        const all = [...this.machines.hosts, ...this.machines.others].flatMap((machine) => [machine, ...machine.guests]);
        const { problems, waiting } = countsOf(this.machines);
        const worst = worstFirst(this.machines)[0];
        const worstState = worst ? stateOf({ ...worst, guests: [] }) : undefined;
        const level = levelOfState(worstState);
        const main = !all.length
            ? this.text("common.no_machines")
            : worst && worstState
              ? this.format(this.text(`card.line_${worstState}`), { name: worst.name })
              : this.count("card.line_ok", all.length);
        const parts: LinePart[] = [];
        if (all.length) {
            if (problems)
                parts.push({
                    long: this.count("card.problems", problems),
                    short: problems,
                    icon: "mdi:alert-circle-outline",
                    tone: "critical",
                });
            if (waiting)
                parts.push({
                    long: this.count("card.waiting", waiting),
                    short: waiting,
                    icon: "mdi:arrow-up-bold-circle-outline",
                    tone: "warning",
                });
            if (worstState)
                parts.push({ long: this.count("card.machines", all.length), short: all.length, icon: "mdi:server", minor: true });
        }
        return html`<ha-card class="as-line look-line look-fit-${this.lineFit.rest}">
            ${all.length ? html`<span class="look-disc ${level === "ok" ? "" : level}">${this.icon(this.config!.icon ?? "mdi:server")}</span>` : nothing}
            <span class="look-line-main" title=${main}>${main}</span>
            ${lineRest(parts, this.lineFit)}
        </ha-card>`;
    }

    /** An icon centred by its glyph. A changed icon is a new element, so a glyph is never measured from the icon before it. */
    private icon(icon: string): unknown {
        return keyed(icon, html`<ha-icon class="centred" icon=${icon}></ha-icon>`);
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

    private press(entity: string): void {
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
            lookHeader,
            lookScroll,
            lookLine,
            fadeStyles,
            css`
                :host {
                    --hoc-ok: var(--success-color, #43a047);
                    --hoc-warning: var(--warning-color, #ffa600);
                    --hoc-critical: var(--error-color, #db4437);
                    --hoc-track: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    --hoc-panel: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                    --hoc-lit: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    --hoc-color-0: var(--primary-color);
                    --hoc-color-1: var(--success-color, #43a047);
                    --hoc-color-2: #c792ea;
                    --hoc-color-3: var(--warning-color, #ffa600);
                    --hoc-color-4: #4dd0e1;
                    --hoc-color-5: #f48fb1;
                    /* What each line of machines grows by to fill the card's rows. */
                    --hoc-line-share: 0px;
                }

                ha-card {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    padding: 16px;
                    box-sizing: border-box;
                    transition: none;
                    container-type: inline-size;
                }

                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                }

                ha-card.held .list {
                    flex: 1 1 0;
                    min-height: 0;
                }

                ha-card.follows:not(.capped) .list {
                    overflow: visible;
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

                ha-icon {
                    line-height: 0;
                }

                .look-disc.warning {
                    --look-state: var(--hoc-warning);
                }

                .look-disc.critical {
                    --look-state: var(--hoc-critical);
                }

                .ok {
                    color: inherit;
                }

                .warning {
                    color: var(--hoc-warning);
                }

                .critical {
                    color: var(--hoc-critical);
                }

                .ellipsis {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                /* A pill that only shows something. */
                .pill {
                    flex: none;
                    font-size: 12px;
                    line-height: 18px;
                    padding: 0 8px;
                    border-radius: 999px;
                    white-space: nowrap;
                    color: var(--secondary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .pill.warning {
                    color: var(--hoc-warning);
                    background: color-mix(in srgb, var(--hoc-warning) 15%, transparent);
                }

                .pill.critical {
                    color: var(--hoc-critical);
                    background: color-mix(in srgb, var(--hoc-critical) 15%, transparent);
                }

                .message {
                    font-size: 13px;
                    color: var(--secondary-text-color);
                }

                .machines {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    /* The packed tiles' last gap hangs below them, and must not give a held list room to scroll. */
                    overflow-y: clip;
                }

                /* A machine is a panel, which grows by its share of the card's spare room under its content, which stays at the top. */
                .panel {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    box-sizing: border-box;
                    min-width: 0;
                    padding: 10px 10px calc(10px + var(--hoc-line-share));
                    border-radius: 10px;
                    background: var(--hoc-panel);
                }

                .panel.broken {
                    background: color-mix(in srgb, var(--hoc-critical) 9%, var(--hoc-panel));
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
                    padding-bottom: calc(10px + var(--hoc-line-share) + var(--hoc-tile-fill, 0px));
                }

                .head {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }

                /* Lit 4 px past the disc and the text, as a row is. */
                .who {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin: -4px;
                    padding: 4px;
                    border-radius: 8px;
                    cursor: pointer;
                }

                .text {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                }

                .name-line {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }

                .name {
                    flex: 0 1 auto;
                    min-width: 0;
                    font-size: 14px;
                    line-height: 20px;
                    font-weight: 600;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .state ha-icon {
                    --mdc-icon-size: 13px;
                    display: flex;
                }

                /* Only its icon in a circle as high as a pill. Its words stay laid out out of sight, for fitPills() to measure. */
                .state.iconic {
                    position: relative;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 18px;
                    height: 18px;
                    padding: 0;
                }

                .state.iconic .state-words {
                    position: absolute;
                    left: 0;
                    visibility: hidden;
                    pointer-events: none;
                }

                .sub {
                    font-size: 12px;
                    line-height: 16px;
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

                /* The card's one call to action, a filled pill in the primary colour. */
                .wake {
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    height: 28px;
                    padding: 0 12px 0 10px;
                    border-radius: 999px;
                    font-size: 13px;
                    font-weight: var(--ha-font-weight-medium, 500);
                    color: var(--text-primary-color, #fff);
                    background: var(--primary-color);
                    --mdc-icon-size: 18px;
                }

                .wake ha-icon {
                    display: flex;
                }

                .wake.icon-only {
                    width: 32px;
                    height: 32px;
                    padding: 0;
                    justify-content: center;
                }

                /* The bars share one grid, so their tracks end at the same point whatever their values say. */
                .bars {
                    display: grid;
                    grid-template-columns: 40px 1fr auto;
                    gap: 6px 8px;
                    align-items: center;
                    font-size: 12px;
                }

                .bars .label {
                    color: var(--secondary-text-color);
                }

                .track {
                    height: 8px;
                    border-radius: 4px;
                    background: var(--hoc-track);
                    overflow: hidden;
                }

                .fill {
                    display: block;
                    height: 100%;
                    border-radius: 4px;
                    background-color: var(--hoc-ok);
                    transition:
                        width 0.6s ease-out,
                        background-color 0.6s ease-out;
                }

                .fill.ok {
                    color: inherit;
                }

                .fill.warning {
                    background-color: var(--hoc-warning);
                }

                .fill.critical {
                    background-color: var(--hoc-critical);
                }

                .value {
                    text-align: right;
                    white-space: nowrap;
                    font-size: 13px;
                    font-variant-numeric: tabular-nums;
                }

                .amounts {
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }

                .split {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                    font-size: 12px;
                    color: var(--secondary-text-color);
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

                /* A row reaches 4 px past its text, lit inside it 2 px off the rules above and under it. */
                .guest {
                    position: relative;
                    display: grid;
                    grid-template-columns: 1fr repeat(3, 48px);
                    gap: 6px;
                    align-items: center;
                    min-height: 36px;
                    margin: 0 -4px;
                    padding: 0 4px;
                    box-shadow: inset 0 1px var(--divider-color);
                    font-size: 14px;
                    cursor: pointer;
                }

                .guest::after {
                    content: "";
                    position: absolute;
                    inset: 2px 0;
                    border-radius: 8px;
                    pointer-events: none;
                }

                .guest.heading {
                    min-height: 18px;
                    box-shadow: none;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                    cursor: default;
                }

                .guest > :not(:first-child),
                .num {
                    text-align: right;
                    font-variant-numeric: tabular-nums;
                }

                .gname {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                }

                .dot {
                    flex: none;
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                }

                .mark {
                    flex: none;
                    display: flex;
                    --mdc-icon-size: 16px;
                }

                .downmark {
                    flex: none;
                    font-size: 12px;
                    color: var(--hoc-critical);
                }

                .none {
                    color: var(--secondary-text-color);
                }

                .mounts {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }

                .mount-line {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0 12px;
                }

                .mount-who {
                    color: var(--primary-text-color);
                }

                /* A mount wraps whole, never between its path and its value. */
                .mount {
                    white-space: nowrap;
                }

                .mount b {
                    font-weight: 400;
                    color: var(--primary-text-color);
                }

                .mount b.warning {
                    color: var(--hoc-warning);
                }

                .mount b.critical {
                    color: var(--hoc-critical);
                }

                .reason {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--hoc-warning);
                }

                .problem {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--hoc-critical);
                }

                .chips {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 6px;
                }

                /* A pill that opens its entity has a border, as a control does. One that only shows has a tint instead. */
                .chip {
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                    max-width: 100%;
                    box-sizing: border-box;
                    height: 24px;
                    padding: 0 10px;
                    border: 1px solid var(--divider-color);
                    border-radius: 999px;
                    font-size: 12px;
                    color: var(--primary-text-color);
                    --mdc-icon-size: 14px;
                }

                .chip ha-icon {
                    flex: none;
                    display: flex;
                }

                .chip.shown {
                    border-color: transparent;
                    color: var(--secondary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .chip.warning {
                    border-color: transparent;
                    color: var(--hoc-warning);
                    background: color-mix(in srgb, var(--hoc-warning) 15%, transparent);
                }

                .chip.critical {
                    border-color: transparent;
                    color: var(--hoc-critical);
                    background: color-mix(in srgb, var(--hoc-critical) 15%, transparent);
                }

                .temp {
                    flex: none;
                    color: var(--secondary-text-color);
                }

                .temp.warning {
                    color: var(--hoc-warning);
                }

                .temp.critical {
                    color: var(--hoc-critical);
                }

                /* The compact layout. */
                .rows {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }

                .group {
                    padding: 3px 10px;
                    border-radius: 10px;
                    background: var(--hoc-panel);
                }

                .group.broken {
                    background: color-mix(in srgb, var(--hoc-critical) 9%, var(--hoc-panel));
                }

                .row {
                    position: relative;
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) repeat(3, 40px);
                    gap: 6px;
                    align-items: center;
                    height: calc(32px + var(--hoc-line-share));
                    margin: 0 -6px;
                    padding: 0 6px;
                    font-size: 14px;
                    cursor: pointer;
                }

                .row.worded {
                    grid-template-columns: minmax(0, 1fr) auto;
                }

                .group > .row:not(.guest-row) + .row:not(.guest-row)::before {
                    content: "";
                    position: absolute;
                    inset: 0 6px auto;
                    border-top: 1px solid var(--divider-color);
                }

                .row::after {
                    content: "";
                    position: absolute;
                    inset: 1px 0;
                    border-radius: 8px;
                    pointer-events: none;
                }

                .row.heading {
                    height: auto;
                    margin: 0;
                    padding: 0 10px;
                    font-size: 11px;
                    color: var(--secondary-text-color);
                    text-align: end;
                    cursor: default;
                }

                .row-name {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                    height: 100%;
                }

                .row:not(.guest-row) .row-name .ellipsis {
                    font-weight: 500;
                }

                .guest-row {
                    height: calc(26px + var(--hoc-line-share));
                    font-size: 13px;
                }

                /* A guest hangs on a line down from its host's icon, which ends as far above the panel's edge as it starts below the icon. */
                .guest-row .row-name {
                    position: relative;
                    margin-inline-start: 11px;
                    padding-inline-start: 13px;
                }

                .guest-row .row-name::before {
                    content: "";
                    position: absolute;
                    inset-block: 0;
                    inset-inline-start: 0;
                    width: 2px;
                    background: var(--divider-color);
                }

                .guest-row:last-child .row-name::before {
                    bottom: 7px;
                }

                .row-icon {
                    flex: none;
                    display: flex;
                    justify-content: center;
                    width: 24px;
                    color: var(--state-icon-color, var(--secondary-text-color));
                    --mdc-icon-size: 20px;
                }

                .row-icon.warning {
                    color: var(--hoc-warning);
                }

                .row-icon.critical {
                    color: var(--hoc-critical);
                }

                .marks {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 3px;
                }

                .narrow-mark {
                    display: none;
                }

                .num {
                    font-size: 13px;
                    text-align: end;
                    font-variant-numeric: tabular-nums;
                }

                .row-words {
                    font-size: 12px;
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                }

                .row-words.critical {
                    color: var(--hoc-critical);
                }

                /* The line layout. */
                .look-line .look-disc {
                    flex: none;
                }

                .who:focus-visible,
                .guest:focus-visible,
                .row:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: -2px;
                }

                button:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                @media (hover: hover) {
                    .who:hover,
                    .guest:not(.heading):hover::after,
                    .row:not(.heading):hover::after {
                        background: var(--hoc-lit);
                    }

                    .chip:not(.shown):not(.warning):not(.critical):hover {
                        border-color: var(--secondary-text-color);
                    }

                    button.chip.warning:hover {
                        background: color-mix(in srgb, var(--hoc-warning) 26%, transparent);
                    }

                    button.chip.critical:hover {
                        background: color-mix(in srgb, var(--hoc-critical) 26%, transparent);
                    }

                    .wake:hover {
                        filter: brightness(1.1);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .fill {
                        transition: none;
                    }
                }

                /* A card of 360 px or less leaves out the amounts beside the percentages. */
                @container (max-width: 336px) {
                    .amounts {
                        display: none;
                    }

                    .guest {
                        grid-template-columns: 1fr repeat(3, 42px);
                        gap: 4px;
                    }
                }

                /* A compact card under 300 px leaves out the disk column, and shows each machine's worst mark alone. */
                @container (max-width: 273px) {
                    .row {
                        grid-template-columns: minmax(0, 1fr) repeat(2, 36px);
                    }

                    .group {
                        padding-inline: 8px;
                    }

                    .row.heading {
                        padding-inline: 8px;
                    }

                    .disk-column,
                    .wide-mark {
                        display: none;
                    }

                    .narrow-mark {
                        display: flex;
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
