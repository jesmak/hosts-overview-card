/**
 * A dashboard card for the machines of a home network: a host with its guests nested under it and its memory split
 * between them, every machine's load, memory, disk, uptime, updates and mounts, and the health of their disks. Besides
 * the full card, a compact row for each machine and a single line for them all.
 */
import { LitElement, css, html, nothing, render } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import { GestureDetector, hasGestures } from "./actions";
import type { Gesture } from "./actions";
import { CARD_VERSION, DEFAULT_ICON } from "./const";
import "./editor";
import { ScrollFade, fadeStyles } from "./fade";
import { centreIcon } from "./glyph";
import type { HomeAssistant } from "./hass";
import { countsOf, detailsOf, flagOf, levelOfState, machinesOf, memorySplit, missingOf, stateOf, watchedOf, worstFirst } from "./hosts";
import type { Detail, DiskView, Level, MachineState, MachineView, Machines, Reading } from "./hosts";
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
import { idsInfo, lineRest, lookHeader, lookLine, lookMessage, lookScroll, markBar, measureLine, problem } from "./look";
import type { LineFit, LinePart } from "./look";
import { LAYOUTS, asMeant } from "./types";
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

/** The icon of entities that aren't there, as the shared problems have it. */
const MISSING_ICON = "mdi:help-circle-outline";

/** The least rows the card can be held to: the header and the first lines of a machine, or of the compact rows. */
const MIN_ROWS = 3;

/** Under this width of card its padding is 12 px rather than 16, as on every card. */
const NARROW_PX = 400;

/** A held card spreads less than a row of room over its lines of machines, and leaves more under them. */
const ROW_WITH_GAP_PX = 64;

/** Room for a measure read in fractions of a pixel, smaller than the 1/64 px a browser lays out in. */
const SLACK_PX = 0.01;

/**
 * The room placed is kept this much short of what was measured, as lines of text of a fractional height (19.2 px) land on
 * the 1/64 px grid a little differently once the gaps around them move.
 */
const SNAP_PX = 0.5;
/** A bar is three cells of the bars' grid: its label, its track and its value. */
const BAR_CELLS = 3;
/** How far the tooltip keeps from its part and from the card's sides. */
const TIP_GAP_PX = 6;

/** How much the full layout's spare room first widens each gap between two parts of a panel, which helps it read most. */
const PART_GROW_PX = 4;
/** Then how much it widens each gap between two bars. */
const BAR_GROW_PX = 6;
/** Then how much more it widens each gap between two parts, before the rest goes to the panels' padding. */
const PART_MORE_PX = 6;
/** How much each gap between two bars may narrow, when that saves the card a whole row or keeps a held one from scrolling. */
const BAR_SHRINK_PX = 3;
/** Then how much each gap between two parts may narrow in a held card, when that keeps it from scrolling. */
const PART_SHRINK_PX = 2;

/** Rounded down to the 1/64 px a browser lays out in, so what is counted for a part is exactly what it grows by. */
function down64(px: number): number {
    return Math.floor(px * 64) / 64;
}

/** The gaps the full layout's spare room can go into: between two bars, between two parts of a panel, and its panels. */
export interface SpareGaps {
    bars: number;
    parts: number;
    panels: number;
}

/**
 * The full layout's spare room placed, a tier at a time: up to `PART_GROW_PX` into each gap between a panel's parts, then
 * up to `BAR_GROW_PX` into each gap between bars, then up to `PART_MORE_PX` more between the parts, and the rest shared by
 * the panels, half above each one's content and half below. Less than none narrows the gaps between bars instead, by no
 * more than `BAR_SHRINK_PX`, then the gaps between parts by no more than `PART_SHRINK_PX`.
 */
export function placeSpare(spare: number, gaps: SpareGaps): { part: number; bar: number; pad: number; grown: number } {
    const fill = (room: number, count: number, most: number) => (count && room > 0 ? Math.min(most, room / count) : 0);
    let part: number;
    let bar: number;
    if (spare < 0) {
        bar = gaps.bars ? Math.max(-BAR_SHRINK_PX, spare / gaps.bars) : 0;
        part = gaps.parts ? Math.max(-PART_SHRINK_PX, Math.min(0, spare - bar * gaps.bars) / gaps.parts) : 0;
    } else {
        part = fill(spare, gaps.parts, PART_GROW_PX);
        bar = fill(spare - part * gaps.parts, gaps.bars, BAR_GROW_PX);
        part += fill(spare - part * gaps.parts - bar * gaps.bars, gaps.parts, PART_MORE_PX);
    }
    part = down64(part);
    bar = down64(bar);
    const left = spare - part * gaps.parts - bar * gaps.bars;
    const pad = gaps.panels ? Math.max(0, down64(left / (2 * gaps.panels))) : 0;
    return { part, bar, pad, grown: part * gaps.parts + bar * gaps.bars + pad * 2 * gaps.panels };
}

/** A tooltip: a plain text, or blocks each under a title, with its items as small panels. */
interface TipItem {
    icon: string;
    tone?: Level;
    text: string;
}
interface TipBlock {
    title: string;
    icon: string;
    items: TipItem[];
}
type Tip = string | TipBlock[];
type Tipped = HTMLElement & { hocTip?: Tip };

/** What a detail is drawn with in a tooltip: the icon of its machine state and that state's colour. */
const DETAIL_LOOK: Record<Detail["kind"], [MachineState, Level]> = {
    down: ["down", "critical"],
    disk: ["disk", "critical"],
    attention: ["attention", "warning"],
    update: ["updates", "warning"],
    packages: ["updates", "warning"],
};

/** A tooltip read out as one line, for a screen reader. */
function tipText(tip: Tip): string {
    return typeof tip === "string" ? tip : tip.map((block) => [block.title, ...block.items.map((item) => item.text)].join(", ")).join(". ");
}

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

/** Kept, as making a formatter is slow and every machine has several numbers on every redraw. */
const numberFormats = new Map<string, Intl.NumberFormat>();

function numberFormat(language: string, digits: number): Intl.NumberFormat {
    const key = `${language} ${digits}`;
    const kept =
        numberFormats.get(key) ?? new Intl.NumberFormat(language, { minimumFractionDigits: digits, maximumFractionDigits: digits });
    numberFormats.set(key, kept);
    return kept;
}

/** A day and month, such as a disk's last self-test, one formatter per language and time zone, the browser's when none is given. */
const dayFormats = new Map<string, Intl.DateTimeFormat>();

function dayFormat(language: string, timeZone?: string): Intl.DateTimeFormat {
    const key = `${language} ${timeZone ?? ""}`;
    const kept = dayFormats.get(key) ?? new Intl.DateTimeFormat(language, { day: "numeric", month: "numeric", timeZone });
    dayFormats.set(key, kept);
    return kept;
}

const px = (value: string) => parseFloat(value) || 0;

/**
 * How much smaller an element is drawn than laid out, as in a dialog's opening scale. 1 when it isn't drawn. Its computed
 * width is its border box's, as it is `box-sizing: border-box`, and exact, where `offsetWidth` is rounded: a width of part
 * pixels would pass for a scale, and the content come out a hair too tall or too low.
 */
export function drawnScale(element: HTMLElement): number {
    const layout = parseFloat(getComputedStyle(element).width) || element.offsetWidth;
    return layout ? element.getBoundingClientRect().width / layout || 1 : 1;
}

/** Is the configuration's shape something the card can draw? */
function wellFormed(config: HostsOverviewCardConfig): boolean {
    const text = (value: unknown) => value === undefined || typeof value === "string";
    const action = (value: unknown) => value === undefined || (Boolean(value) && typeof value === "object");
    return (
        Boolean(config) &&
        text(config.title) &&
        text(config.icon) &&
        (config.icon_color == null || typeof config.icon_color === "boolean") &&
        (config.hide_scrollbar == null || typeof config.hide_scrollbar === "boolean") &&
        (config.machines === undefined || Array.isArray(config.machines)) &&
        !(config.machines ?? []).some(
            (machine) =>
                !machine ||
                typeof machine !== "object" ||
                typeof machine.name !== "string" ||
                ![machine.tap_action, machine.hold_action, machine.double_tap_action].every(action) ||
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

@customElement("hosts-overview-card")
export class HostsOverviewCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: HostsOverviewCardConfig;
    @state() private narrow = false;
    /** The machines whose state pill is only its icon, as its words don't fit beside the whole name, by their keys. */
    @state() private iconic: ReadonlySet<string> = new Set();
    /** The whole rows the card fills on a sections view's automatic rows, in pixels, or 0. */
    @state() private filled = 0;
    /** The pixels each line of machines grows by to fill the card's rows. */
    @state() private share = 0;
    /** The full layout's gaps the spare room goes into, as counted in the card the last time it was measured. */
    @state() private gaps: SpareGaps = { bars: 0, parts: 0, panels: 0 };
    /** What the last render widened each of those gaps by. */
    private placed = { part: 0, bar: 0, pad: 0 };
    /** The most the machines take while the card follows its content and they reach `list_rows`, past which they scroll. */
    @state() private listMax = 0;
    /** What the tooltip is shown for, and whether a tap opened it, so leaving with the pointer doesn't close it. */
    private tipFor?: HTMLElement;
    private tipTapped = false;
    /** How the line fits its width, as `measureLine()` measured it. */
    @state() private lineFit: LineFit = { rest: "words", label: true };
    private machines: Machines = { hosts: [], others: [] };
    /** The entities the configuration names that aren't there. */
    private missing: string[] = [];
    /** The machine the last pointer, click or key was on. */
    private acting?: MachineView;
    private readonly gestures = new GestureDetector(
        () => this.acting?.config,
        (gesture) => this.act(gesture),
    );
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
            () => this.config?.hide_scrollbar === true,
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
        const removed = config ? removedOptions(config) : [];
        config = asMeant(config);
        if (!wellFormed(config)) throw new Error(translate(language, "common.invalid_configuration"));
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
        if (kind === "line") return { columns: 12, min_columns: 6, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
        const rows = gridRows(this.config ?? {});
        const columns = kind === "compact" ? { columns: 12, min_columns: 9 } : { columns: 12, min_columns: 12 };
        return { ...columns, max_columns: 12, min_rows: MIN_ROWS, ...(rows === undefined ? {} : { rows }) };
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
        this.gestures.dispose();
        this.hideTip();
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        if (changed.size > 1 || !changed.has("hass")) return true;
        const old = changed.get("hass") as HomeAssistant | undefined;
        if (!old || !this.hass || old.locale !== this.hass.locale) return true;
        return this.watched.some((entity) => old.states[entity] !== this.hass!.states[entity]);
    }

    protected willUpdate(): void {
        if (!this.hass || !this.config) return;
        this.machines = machinesOf(this.hass, this.config);
        this.missing = missingOf(this.hass, this.config);
    }

    protected updated(): void {
        // An update already queued still runs after the card has left the page, and must not start watching again.
        if (!this.isConnected) return;
        const card = this.renderRoot.querySelector("ha-card");
        if (card) this.resizes?.observe(card);
        if (this.tipFor && !this.tipFor.isConnected) this.hideTip();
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
     * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows, and
     * its machines take no more than `list_rows` and scroll past it. Held to rows or a height, it is that tall and its
     * machines scroll. Either way the room left over, less than a row, is shared between the lines of machines (a panel or a
     * compact row), so it never gathers into one gap, unless they scroll, when it goes to the scroller. A
     * held card with a row or more to spare leaves it under its machines.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const list = card?.querySelector<HTMLElement>(":scope > .list");
        if (!card || !card.offsetWidth) return;
        const held = this.held();
        const scale = drawnScale(card);
        const grown = this.grown(card);
        // The list grows to whatever height a held card gives it, so its content is what counts, less what the last render
        // gave the lines. Its height, not its bottom, as it may be scrolled.
        const natural = list ? (list.firstElementChild ?? list).getBoundingClientRect().height / scale - grown : 0;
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
        // A problem's few words take the least rows, as their own height would take two or three by the card's width.
        const content = list ? (list.getBoundingClientRect().top - top) / scale + natural + foot : rowsHeight(MIN_ROWS);
        // The full layout's gaps may narrow a little, which may be enough for a row less, or for a held card not to scroll.
        const { bars, parts } = this.gaps;
        const squeeze = list && this.kind() === "full" ? bars * BAR_SHRINK_PX + (held ? parts * PART_SHRINK_PX : 0) : 0;
        let filled = held ? 0 : wholeRows(content - SLACK_PX);
        if (filled > ROW_WITH_GAP_PX && content + SNAP_PX - squeeze <= filled - ROW_WITH_GAP_PX) filled -= ROW_WITH_GAP_PX;
        const room = held ? card.offsetHeight - content : filled - content;
        // Room that is there is never placed as less than none, so only a card short of its content narrows its gaps.
        let spare = room >= 0 ? Math.max(0, room - SNAP_PX) : room - SNAP_PX;
        if (held && (room >= ROW_WITH_GAP_PX || spare < -squeeze)) spare = 0;
        if (filled !== this.filled) this.filled = filled;
        const share = list && (spare > 0 || (spare < 0 && squeeze)) ? (this.kind() === "compact" ? spare / this.lines() : spare) : 0;
        if (Math.abs(share - this.share) > SLACK_PX) this.share = share;
    }

    /**
     * How much the last render grew the list: each compact row by the share, or each of the full layout's gaps by what
     * `placeSpare()` gave it. The gaps are counted in the card as drawn, the flex gaps between a panel's parts and the
     * rows of its bars' grid, so what is counted is what the styles widen. A changed count renders again.
     */
    private grown(card: HTMLElement): number {
        if (this.kind() === "compact") return this.lines() * this.share;
        const panels = [...card.querySelectorAll<HTMLElement>(".panel")];
        const gaps: SpareGaps = {
            bars: [...card.querySelectorAll(".bars")].reduce((sum, bars) => sum + Math.max(0, bars.children.length / BAR_CELLS - 1), 0),
            parts: panels.reduce((sum, panel) => sum + Math.max(0, panel.children.length - 1), 0),
            panels: panels.length,
        };
        if (gaps.bars !== this.gaps.bars || gaps.parts !== this.gaps.parts || gaps.panels !== this.gaps.panels) this.gaps = gaps;
        const { part, bar, pad } = this.placed;
        return part * gaps.parts + bar * gaps.bars + pad * 2 * gaps.panels;
    }

    private lines(): number {
        return this.kind() === "compact" ? this.compactRows() : this.machines.hosts.length + this.machines.others.length;
    }

    private compactRows(): number {
        return [...this.machines.hosts, ...this.machines.others].reduce((sum, machine) => sum + 1 + machine.guests.length, 0);
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.config || !this.hass) return nothing;
        const kind = this.kind();
        if (kind === "line") return this.renderLine();
        const empty = this.empty();
        const classes = [this.held() ? "held" : "follows", this.listMax ? "capped" : "", this.narrow ? "narrow" : "", kind]
            .filter(Boolean)
            .join(" ");
        const machines = empty ? nothing : kind === "compact" ? this.compact() : this.full();
        const placed = kind === "full" && this.share ? placeSpare(this.share, this.gaps) : undefined;
        this.placed = placed ?? { part: 0, bar: 0, pad: 0 };
        const share = !this.share
            ? ""
            : placed
              ? `--hoc-part-grow: ${placed.part}px; --hoc-bar-grow: ${placed.bar}px; --hoc-pad-grow: ${placed.pad}px`
              : `--hoc-line-share: ${this.share}px`;
        const filled = this.filled && !this.held() ? `min-height: ${this.filled}px` : "";
        const style = [heightStyle(this.config, this.layout), filled, share].filter(Boolean).join("; ");
        return html`<ha-card
            class=${classes}
            style=${style}
            @pointerover=${this.onTipOver}
            @pointerout=${this.onTipOut}
            @focusin=${this.onTipFocus}
            @focusout=${this.hideTip}
            @click=${this.tipClick}
        >
            ${
                empty
                    ? html`${this.troubleHeader()} ${problem("setup", this.text("common.no_machines"))}`
                    : html`${this.header()} ${this.missingLine()}
                          <div
                              class="list look-scroll"
                              style=${this.listMax ? `max-height: ${this.listMax}px` : ""}
                              @scroll=${this.hideTip}
                          >
                              ${machines}
                          </div>`
            }
            <div class="tip" role="tooltip" hidden></div>
        </ha-card>`;
    }

    /** A detail in words, its machine left to the block it is under. */
    private detailItem(detail: Detail): TipItem {
        const { machine } = detail;
        const [state, tone] = DETAIL_LOOK[detail.kind];
        const text =
            detail.kind === "down"
                ? this.text("card.state_down")
                : detail.kind === "disk"
                  ? [detail.disk.name, detail.disk.problems.join(", ") || this.text("card.disk_problem")].join(" · ")
                  : detail.kind === "attention"
                    ? (detail.reason ?? this.text("card.attention"))
                    : detail.kind === "update"
                      ? [detail.update.title, detail.update.latest].filter(Boolean).join(" ")
                      : machine.security
                        ? this.count("card.packages_security", machine.packages, { security: machine.security })
                        : this.count("card.packages", machine.packages);
        return { icon: STATE_ICONS[state], tone, text };
    }

    /** The details as a block a machine, in the order its first detail comes. */
    private machineTip(details: Detail[]): TipBlock[] {
        const blocks = new Map<MachineView, TipBlock>();
        for (const detail of details) {
            const { machine } = detail;
            if (!blocks.has(machine)) blocks.set(machine, { title: machine.name, icon: machine.icon ?? DEFAULT_ICON, items: [] });
            blocks.get(machine)!.items.push(this.detailItem(detail));
        }
        return [...blocks.values()];
    }

    private readonly onTipOver = (event: PointerEvent): void => {
        if (event.pointerType === "touch" || this.tipTapped) return;
        const target = (event.target as HTMLElement).closest<HTMLElement>("[data-tip]");
        if (target && target !== this.tipFor) this.showTip(target);
    };

    private readonly onTipOut = (event: PointerEvent): void => {
        if (this.tipTapped || !this.tipFor) return;
        if (!this.tipFor.contains(event.relatedTarget as Node | null)) this.hideTip();
    };

    /** A machine's name reached by the keyboard shows its pill's tooltip. */
    private readonly onTipFocus = (event: FocusEvent): void => {
        const target = event.target as HTMLElement;
        // A click focuses a machine's name too, and opens its more-info, which needs no tooltip over it.
        if (!target.matches(":focus-visible")) return;
        const tipped = target.closest<HTMLElement>("[data-tip]") ?? target.querySelector<HTMLElement>(".pill[data-tip]");
        if (tipped) this.showTip(tipped);
    };

    /**
     * A tap on a pill or a mark shows its tooltip, or hides it again, and opens nothing, as the part a pointer hovers is
     * all a touch screen has. Any other tap hides it, and goes on to whatever it opens.
     */
    private readonly tipClick = {
        handleEvent: (event: MouseEvent): void => {
            const target = (event.target as HTMLElement).closest<HTMLElement>("[data-tap]");
            if (!target) {
                this.hideTip();
                return;
            }
            event.stopPropagation();
            if (this.tipFor === target && this.tipTapped) {
                this.hideTip();
                return;
            }
            this.showTip(target);
            this.tipTapped = true;
            document.addEventListener("click", this.outsideClick, true);
        },
        capture: true,
    };

    /** Shows the tooltip under its part, or over it where the card has no room below, and inside the card's sides. */
    private showTip(target: HTMLElement): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const tip = card?.querySelector<HTMLElement>(":scope > .tip");
        const content = (target as Tipped).hocTip;
        // A text tells what it says in a tooltip only when it is cut short.
        const whole = target.dataset.tip === "cut" && target.scrollWidth <= target.clientWidth;
        if (!card || !tip || !content || whole) return;
        render(
            typeof content === "string"
                ? html`${content}`
                : content.map(
                      (block) =>
                          html`<div class="tip-block">
                              <div class="tip-title"><ha-icon icon=${block.icon}></ha-icon>${block.title}</div>
                              ${block.items.map(
                                  (item) =>
                                      html`<div class="tip-item">
                                          <ha-icon class=${item.tone ?? ""} icon=${item.icon}></ha-icon><span>${item.text}</span>
                                      </div>`,
                              )}
                          </div>`,
                  ),
            tip,
        );
        tip.classList.toggle("blocks", typeof content !== "string");
        tip.hidden = false;
        this.tipFor = target;
        this.tipTapped = false;
        const scale = drawnScale(card);
        const box = card.getBoundingClientRect();
        const part = target.getBoundingClientRect();
        const width = tip.offsetWidth;
        const height = tip.offsetHeight;
        const centre = (part.left + part.width / 2 - box.left) / scale;
        const below = (part.bottom - box.top) / scale + TIP_GAP_PX;
        const above = (part.top - box.top) / scale - TIP_GAP_PX - height;
        tip.style.left = `${Math.max(TIP_GAP_PX, Math.min(card.clientWidth - width - TIP_GAP_PX, centre - width / 2))}px`;
        tip.style.top = `${below + height <= card.clientHeight || above < 0 ? below : above}px`;
    }

    private readonly hideTip = (): void => {
        const tip = this.renderRoot.querySelector<HTMLElement>("ha-card > .tip");
        if (tip) tip.hidden = true;
        this.tipFor = undefined;
        this.tipTapped = false;
        document.removeEventListener("click", this.outsideClick, true);
    };

    /** A click anywhere else on the page hides a tooltip a tap opened. One in the card is the card's own to handle. */
    private readonly outsideClick = (event: MouseEvent): void => {
        if (!event.composedPath().includes(this)) this.hideTip();
    };

    private empty(): boolean {
        return !this.machines.hosts.length && !this.machines.others.length;
    }

    /** The entities that aren't there, on a line over the machines. */
    private missingLine(): TemplateResult | typeof nothing {
        if (!this.missing.length) return nothing;
        return html`<div class="look-message">
            <ha-icon icon=${MISSING_ICON}></ha-icon>
            <div class="look-message-text">
                <span class="look-message-words">${this.count("common.missing", this.missing.length)}</span> ${idsInfo(this.missing)}
            </div>
        </div>`;
    }

    /** With no machines the header is the icon and the title alone, or left out when the card has neither. */
    private troubleHeader(): TemplateResult | typeof nothing {
        const title = this.cardTitle();
        const disc = this.disc("ok");
        if (!title && disc === nothing) return nothing;
        return html`<div class="look-header">
            ${disc}
            <div class="look-title" data-tip="cut" .hocTip=${title}>${title}</div>
        </div>`;
    }

    /** The card's icon in its state's colour, unless the user has turned the colour off, or none for an emptied icon. */
    private disc(level: Level): TemplateResult | typeof nothing {
        const { icon = DEFAULT_ICON, icon_color: color } = this.config!;
        if (!icon) return nothing;
        return html`<span class="look-disc ${level === "ok" || color === false ? "" : level}">${this.icon(icon)}</span>`;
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
        return html`<div class="look-header">
            ${this.disc(level)}
            <div class="look-title" data-tip="cut" .hocTip=${title}>${title}</div>
            ${problems ? html`<span class="pill critical">${this.count("card.problems", problems)}</span>` : nothing}
            ${waiting ? html`<span class="pill warning">${this.count("card.waiting", waiting)}</span>` : nothing}
            ${!problems && !waiting ? html`<span class="pill">${this.text("card.all_ok")}</span>` : nothing}
        </div>`;
    }

    private full(): TemplateResult {
        const { hosts, others } = this.machines;
        return html`<div class="machines">
            ${hosts.map((host, index) => this.host(host, `h${index}`))} ${others.map((machine, index) => this.tile(machine, `t${index}`))}
        </div>`;
    }

    /** A host with its guests: its own lines, its memory split between them, a row per guest, its notices and every disk. */
    private host(host: MachineView, key: string): TemplateResult {
        const split = memorySplit(host);
        const all = [host, ...host.guests];
        const disks = all.flatMap((machine) => machine.disks.map((disk) => ({ machine, disk })));
        const colors = new Map(host.guests.map((guest, index) => [guest, `var(--hoc-color-${index % GUEST_COLORS})`]));
        const down = host.status === "down";
        return this.panel(`host ${flagOf(host) === "critical" ? "broken" : ""}`, [
            this.head(host, key),
            down ? nothing : this.bars(host, Boolean(split)),
            !down && split ? this.split(host, split, colors) : nothing,
            html`<div class="guests" role="table">
                <div class="guest heading" role="row">
                    <span role="columnheader">${this.text("card.guests")}</span>
                    <span role="columnheader">${this.text("card.cpu")}</span>
                    <span role="columnheader">${this.text("card.memory")}</span>
                    <span role="columnheader">${this.text("card.disk")}</span>
                </div>
                ${host.guests.map((guest) => this.guest(guest, colors.get(guest)!))}
            </div>`,
            this.mounts(all),
            this.diskRow(disks),
        ]);
    }

    /** A machine that runs on no other and runs none, in a tile of its own. */
    private tile(machine: MachineView, key: string): TemplateResult {
        return this.panel(`tile ${flagOf(machine) === "critical" ? "broken" : ""}`, [
            this.head(machine, key),
            machine.status === "down" ? nothing : this.bars(machine, false),
            this.mounts([machine]),
            this.diskRow(machine.disks.map((disk) => ({ machine, disk }))),
        ]);
    }

    private panel(classes: string, parts: (TemplateResult | typeof nothing)[]): TemplateResult {
        return html`<section class="panel ${classes}">${parts}</section>`;
    }

    /**
     * A machine's name line: its icon in a disc of its state, its name with its state's pill right after it, and under them
     * its uptime, version, load and temperature, or when it was last reached. Its wake button at the end, while it isn't up.
     */
    private head(machine: MachineView, key: string): TemplateResult {
        const machineState = stateOf(machine);
        const level = levelOfState(machineState);
        const sub = this.subText(machine);
        const wake = this.text("card.wake");
        const iconic = this.iconic.has(key);
        const words = machineState ? this.text(`card.state_${machineState}`) : "";
        const tip = machineState ? this.machineTip(detailsOf(machine)) : [];
        const said = [words, tipText(tip)].filter(Boolean).join(". ");
        return html`<div class="head">
            <div
                class="who ${this.acts(machine) ? "acts" : ""}"
                role=${this.acts(machine) ? "button" : "group"}
                tabindex="0"
                aria-label=${[machine.name, said].filter(Boolean).join(", ")}
                @pointerdown=${(event: PointerEvent) => this.pointerDown(event, machine)}
                @pointerup=${this.pointerUp}
                @pointercancel=${this.pointerUp}
                @pointerleave=${this.pointerUp}
                @click=${() => this.tapped(machine)}
                @keydown=${(event: KeyboardEvent) => this.onKey(event, machine)}
            >
                <span class="look-disc ${level === "ok" ? "" : level}">${this.icon(machine.icon ?? DEFAULT_ICON)}</span>
                <span class="text">
                    <span class="name-line" data-key=${key}>
                        <span class="name" data-tip="cut" .hocTip=${machine.name}>${machine.name}</span>
                        ${
                            machineState
                                ? html`<span
                                      class="pill state ${level} ${iconic ? "iconic" : ""}"
                                      data-tip
                                      data-tap
                                      .hocTip=${tip.length ? tip : words}
                                      ><span class="state-words">${words}</span
                                      >${iconic ? this.icon(STATE_ICONS[machineState]) : nothing}</span
                                  >`
                                : nothing
                        }
                    </span>
                    ${sub ? html`<span class="sub" data-tip="cut" .hocTip=${sub}>${sub}</span>` : nothing}
                </span>
            </div>
            ${
                // A machine that is up needs no waking.
                machine.wake && machine.status !== "up"
                    ? html`<button class="wake" @click=${() => this.press(machine.wake!)}>
                          <ha-icon icon="mdi:power"></ha-icon><span>${wake}</span>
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

    /** The host's memory in use, then a bar of what each guest is given and what is left, each part naming itself in its tooltip. */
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
        const lineText = host.memory
            ? this.format(this.text("card.memory_used"), { used: this.percent(host.memory.value) }) +
              this.format(this.text("card.memory_split"), { given: givenText })
            : this.format(this.text("card.memory_given"), { given: this.percent(given * 100) });
        return html`<div class="split">
            <div class="split-line" data-tip="cut" .hocTip=${lineText}>${line}</div>
            <div class="stack">
                ${split.shares.map(
                    (s) =>
                        html`<span
                            class=${s.guest.status === "down" ? "down" : ""}
                            style="width: ${s.share * 100}%; background: ${colors.get(s.guest)}"
                            data-tip
                            .hocTip=${`${s.guest.name} ${amount(s.share)}`}
                        ></span>`,
                )}
                ${
                    split.free > 0
                        ? html`<span
                              style="width: ${split.free * 100}%"
                              data-tip
                              .hocTip=${this.format(this.text("card.free"), { amount: amount(split.free) })}
                          ></span>`
                        : nothing
                }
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
            : html`${this.marksOf(guest).map(([icon, tip, tone]) => this.mark(icon, tip, tone))}`;
        return html`<div
            class="guest ${this.acts(guest) ? "acts" : ""}"
            role="row"
            tabindex="0"
            @pointerdown=${(event: PointerEvent) => this.pointerDown(event, guest)}
            @pointerup=${this.pointerUp}
            @pointercancel=${this.pointerUp}
            @pointerleave=${this.pointerUp}
            @click=${() => this.tapped(guest)}
            @keydown=${(event: KeyboardEvent) => this.onKey(event, guest)}
        >
            <span role="cell" class="gname">
                <i class="dot" style="background: ${color}"></i>
                <span class="ellipsis" data-tip="cut" .hocTip=${guest.name}>${guest.name}</span>
                ${marks}
            </span>
            ${cell(guest.cpu)} ${cell(guest.memory)} ${cell(guest.disk)}
        </div>`;
    }

    /** A machine's own marks, a disk problem, attention and updates, each with its tooltip. Its guests have marks of their own. */
    private marksOf(machine: MachineView): [string, TipBlock[], Level][] {
        const own = detailsOf({ ...machine, guests: [] });
        const mark = (state: MachineState, tone: Level, kinds: Detail["kind"][]): [string, TipBlock[], Level][] => {
            const details = own.filter((detail) => kinds.includes(detail.kind));
            return details.length ? [[STATE_ICONS[state], this.tipOf(machine, details), tone]] : [];
        };
        return [
            ...mark("disk", "critical", ["disk"]),
            ...mark("attention", "warning", ["attention"]),
            ...mark("updates", "warning", ["update", "packages"]),
        ];
    }

    /** One machine's details in a block of its own, as the machine names them without its guests. */
    private tipOf(machine: MachineView, details: Detail[]): TipBlock[] {
        return [{ title: machine.name, icon: machine.icon ?? DEFAULT_ICON, items: details.map((detail) => this.detailItem(detail)) }];
    }

    private mark(icon: string, tip: TipBlock[], tone: Level, extra = ""): TemplateResult {
        return html`<ha-icon
            class="mark ${tone} ${extra}"
            icon=${icon}
            data-tip
            data-tap
            .hocTip=${tip}
            aria-label=${tipText(tip)}
        ></ha-icon>`;
    }

    /** Each machine's mounts on one line, cut short where they don't fit and whole in its tooltip, the fuller ones coloured. */
    private mounts(machines: MachineView[]): TemplateResult | typeof nothing {
        const lines = machines.filter((machine) => machine.mounts.length && machine.status !== "down");
        if (!lines.length) return nothing;
        const named = machines.length > 1;
        return html`<div class="mounts">
            ${lines.map(
                (machine) =>
                    html`<div
                        class="mount-line"
                        data-tip="cut"
                        .hocTip=${
                            [
                                {
                                    title: machine.name,
                                    icon: machine.icon ?? DEFAULT_ICON,
                                    items: machine.mounts.map((m) => ({
                                        icon: "mdi:folder-outline",
                                        tone: m.reading.level,
                                        text: `${m.path} ${this.percent(m.reading.value)}`,
                                    })),
                                },
                            ] satisfies TipBlock[]
                        }
                    >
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

    /**
     * The disks of a machine and its guests as one row, a segment each in its temperature's colour, red with a problem, its
     * temperature under it, and its name, problems and last self-test in its tooltip.
     */
    private diskRow(disks: { machine: MachineView; disk: DiskView }[]): TemplateResult | typeof nothing {
        if (!disks.length) return nothing;
        const many = new Set(disks.map((d) => d.machine)).size > 1;
        return html`<div class="disk-row">
            <span class="label">${this.text("card.disks")}</span>
            <span class="disk-cells">
                ${disks.map(({ machine, disk }) => {
                    const temperature = disk.temperature;
                    const tone = disk.problem ? "critical" : (temperature?.level ?? "none");
                    const tip: TipBlock[] = [
                        {
                            title: many ? `${machine.name} · ${disk.name}` : disk.name,
                            icon: "mdi:harddisk",
                            items: [
                                ...(temperature
                                    ? [
                                          {
                                              icon: "mdi:thermometer",
                                              tone: temperature.level,
                                              text: this.temperatureText(temperature.value, temperature.unit),
                                          },
                                      ]
                                    : []),
                                ...(disk.problem
                                    ? (disk.problems.length ? disk.problems : [this.text("card.disk_problem")]).map((text) => ({
                                          icon: STATE_ICONS.disk,
                                          tone: "critical" as Level,
                                          text,
                                      }))
                                    : []),
                                ...(disk.selfTest ? [{ icon: "mdi:clipboard-check-outline", text: this.selfTest(disk.selfTest) }] : []),
                            ],
                        },
                    ];
                    return html`<span class="disk-cell ${tone}" data-tip data-tap .hocTip=${tip} aria-label=${tipText(tip)}>
                        <i></i><small>${temperature ? this.temperatureText(temperature.value, temperature.unit) : "–"}</small>
                    </span>`;
                })}
            </span>
        </div>`;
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
        const marks = down ? [] : this.marksOf(machine);
        // A narrow card shows the worst mark alone, its tooltip telling everything the marks would.
        const all = marks.length ? this.tipOf(machine, detailsOf({ ...machine, guests: [] })) : [];
        const metrics = machine.cpu || machine.memory || machine.disk;
        const words = down
            ? machine.since === undefined
                ? this.text("card.state_down")
                : this.format(this.text("card.down_for"), { time: this.duration(Date.now() - machine.since) })
            : !metrics && machine.status === "up"
              ? this.text("card.up")
              : undefined;
        return html`<div
            class="row ${this.acts(machine) ? "acts" : ""} ${guest ? "guest-row" : ""} ${words !== undefined || !metrics ? "worded" : ""}"
            role="row"
            tabindex="0"
            @pointerdown=${(event: PointerEvent) => this.pointerDown(event, machine)}
            @pointerup=${this.pointerUp}
            @pointercancel=${this.pointerUp}
            @pointerleave=${this.pointerUp}
            @click=${() => this.tapped(machine)}
            @keydown=${(event: KeyboardEvent) => this.onKey(event, machine)}
        >
            <span role="cell" class="row-name">
                ${guest ? nothing : html`<span class="row-icon ${level}">${this.icon(machine.icon ?? DEFAULT_ICON)}</span>`}
                <span class="ellipsis" data-tip="cut" .hocTip=${machine.name}>${machine.name}</span>
                ${
                    marks.length
                        ? html`<span class="marks">
                              ${marks.map(([icon, tip, tone]) => this.mark(icon, tip, tone, "wide-mark"))}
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
        if (this.empty()) {
            return html`<ha-card class="look-line">${problem("setup", this.text("common.no_machines"), { beside: true })}</ha-card>`;
        }
        const all = [...this.machines.hosts, ...this.machines.others].flatMap((machine) => [machine, ...machine.guests]);
        const { problems, waiting } = countsOf(this.machines);
        const worst = worstFirst(this.machines)[0];
        const worstState = worst ? stateOf({ ...worst, guests: [] }) : undefined;
        const level = levelOfState(worstState);
        const main =
            worst && worstState
                ? this.format(this.text(`card.line_${worstState}`), { name: worst.name })
                : this.count("card.line_ok", all.length);
        const parts: LinePart[] = [];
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
        if (worstState) parts.push({ long: this.count("card.machines", all.length), short: all.length, icon: DEFAULT_ICON, minor: true });
        if (this.missing.length) {
            parts.push({ icon: MISSING_ICON, title: `${this.count("common.missing", this.missing.length)}\n${this.missing.join(", ")}` });
        }
        return html`<ha-card class="look-line look-fit-${this.lineFit.rest}" @pointerover=${this.onTipOver} @pointerout=${this.onTipOut}>
            ${this.disc(level)}
            <span class="look-line-main" data-tip="cut" .hocTip=${main}>${main}</span>
            ${lineRest(parts, this.lineFit)}
            <div class="tip" role="tooltip" hidden></div>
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
        return numberFormat(this.language(), digits).format(value);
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
        const zone = this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : undefined;
        const date = dayFormat(this.language(), zone).format(time);
        return this.format(this.text("card.self_test"), { date });
    }

    private press(entity: string): void {
        void this.hass?.callService("button", "press", {}, { entity_id: entity });
    }

    /** Whether a tap, a hold or a double tap on a machine does something. One without entities has no more-info to open. */
    private acts({ config, entity }: MachineView): boolean {
        return hasGestures(config) && Boolean(entity || config.tap_action || config.hold_action || config.double_tap_action);
    }

    /** Takes the gestures to a machine. A tap still waiting for its second one on another machine is dropped. */
    private actOn(machine: MachineView): void {
        if (this.acting?.config !== machine.config) this.gestures.dispose();
        this.acting = machine;
    }

    private pointerDown(event: PointerEvent, machine: MachineView): void {
        // A pill or a mark under the pointer has its tooltip to show instead.
        if ((event.target as HTMLElement).closest("[data-tap]") || !this.acts(machine)) return;
        this.actOn(machine);
        this.gestures.pointerDown(event);
    }

    private readonly pointerUp = (): void => this.gestures.pointerUp();

    private tapped(machine: MachineView): void {
        if (!this.acts(machine)) return;
        this.actOn(machine);
        this.gestures.click();
    }

    private onKey(event: KeyboardEvent, machine: MachineView): void {
        if ((event.key !== "Enter" && event.key !== " ") || !this.acts(machine)) return;
        event.preventDefault();
        this.tapped(machine);
    }

    private act(action: Gesture): void {
        if (!this.acting) return;
        const { config: settings, entity } = this.acting;
        const { tap_action, hold_action, double_tap_action } = settings;
        const config = { entity, tap_action, hold_action, double_tap_action };
        this.dispatchEvent(new CustomEvent("hass-action", { detail: { config, action }, bubbles: true, composed: true }));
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
            lookMessage,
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
                    position: relative;
                }

                /* The tooltip, one box on every card, as card-look.md has it, with its heading on the first line. */
                .tip {
                    position: absolute;
                    z-index: 2;
                    max-width: min(280px, calc(100% - 12px));
                    box-sizing: border-box;
                    padding: 6px 8px;
                    border-radius: 8px;
                    font-size: 11px;
                    line-height: 15px;
                    color: var(--primary-text-color);
                    background: var(--card-background-color, #fff);
                    border: 1px solid var(--divider-color);
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
                    pointer-events: none;
                }

                /* A machine or a disk under its name, each thing told about it a small panel with its icon in its colour. */
                .tip.blocks {
                    padding: 8px;
                }

                .tip-block + .tip-block {
                    margin-top: 8px;
                }

                .tip-title {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    margin-bottom: 4px;
                    font-weight: 600;
                    --mdc-icon-size: 13px;
                }

                .tip-title ha-icon {
                    display: flex;
                    color: var(--secondary-text-color);
                }

                .tip-item {
                    display: grid;
                    grid-template-columns: 13px 1fr;
                    gap: 6px;
                    padding: 4px 6px;
                    border-radius: 6px;
                    background: var(--hoc-panel);
                    --mdc-icon-size: 13px;
                }

                .tip-item + .tip-item {
                    margin-top: 3px;
                }

                .tip-item ha-icon {
                    display: flex;
                    height: 15px;
                    align-items: center;
                    color: var(--secondary-text-color);
                }

                .tip-item ha-icon.warning {
                    color: var(--hoc-warning);
                }

                .tip-item ha-icon.critical {
                    color: var(--hoc-critical);
                }

                .tip[hidden] {
                    display: none;
                }

                [data-tap] {
                    cursor: help;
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

                /* The card's own gap is over it. */
                .look-header + .look-message:not(.look-middle) {
                    margin-top: 0;
                }

                /* A hold on a touch screen would otherwise select the text under it. */
                .acts {
                    cursor: pointer;
                    user-select: none;
                    -webkit-touch-callout: none;
                }

                .machines {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }

                /* A machine is a panel, its gaps and padding grown by the card's spare room as placeSpare() places it. */
                .panel {
                    display: flex;
                    flex-direction: column;
                    gap: calc(10px + var(--hoc-part-grow, 0px));
                    box-sizing: border-box;
                    min-width: 0;
                    padding: calc(10px + var(--hoc-pad-grow, 0px)) 10px;
                    border-radius: 10px;
                    background: var(--hoc-panel);
                }

                .panel.broken {
                    background: color-mix(in srgb, var(--hoc-critical) 9%, var(--hoc-panel));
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

                /* Every line of text is one line, cut short where it doesn't fit, so the card's height never follows its width. */
                .sub,
                .split-line,
                .mount-line {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .sub {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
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

                /* The bars share one grid, so their tracks end at the same point whatever their values say. */
                .bars {
                    display: grid;
                    grid-template-columns: 40px 1fr auto;
                    gap: calc(6px + var(--hoc-bar-grow, 0px)) 8px;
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

                .mount-who {
                    color: var(--primary-text-color);
                }

                .mount-who,
                .mount {
                    margin-inline-end: 8px;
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

                /* The disks as one row under the bars' grid, a segment each with its temperature under it. */
                .disk-row {
                    display: grid;
                    grid-template-columns: 40px 1fr;
                    gap: 8px;
                    align-items: start;
                    font-size: 12px;
                }

                .disk-row .label {
                    color: var(--secondary-text-color);
                    line-height: 8px;
                }

                .disk-cells {
                    display: flex;
                    gap: 4px;
                    min-width: 0;
                }

                .disk-cell {
                    flex: 1 1 0;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 3px;
                    cursor: help;
                }

                .disk-cell i {
                    align-self: stretch;
                    height: 8px;
                    border-radius: 4px;
                    background: var(--hoc-ok);
                }

                .disk-cell small {
                    max-width: 100%;
                    overflow: hidden;
                    text-overflow: clip;
                    white-space: nowrap;
                    font-size: 11px;
                    line-height: 14px;
                    color: var(--secondary-text-color);
                    font-variant-numeric: tabular-nums;
                }

                .disk-cell.warning i {
                    background: var(--hoc-warning);
                }

                .disk-cell.critical i {
                    background: var(--hoc-critical);
                }

                .disk-cell.none i {
                    background: var(--hoc-track);
                }

                .disk-cell.warning small {
                    color: var(--hoc-warning);
                }

                .disk-cell.critical small {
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
                    .who.acts:hover,
                    .guest.acts:hover::after,
                    .row.acts:hover::after {
                        background: var(--hoc-lit);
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
