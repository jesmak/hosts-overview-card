import { afterEach, describe, expect, it, vi } from "vitest";

import { HostsOverviewCard, drawnScale, placeSpare } from "../src/hosts-overview-card";
import { LAYOUTS } from "../src/types";
import type { HostsOverviewCardConfig } from "../src/types";

const type = "custom:hosts-overview-card";

describe("setConfig", () => {
    it("turns down a configuration the card would fail on while drawing", () => {
        const card = new HostsOverviewCard();
        for (const config of [
            null,
            { type, thresholds: 5 },
            { type, machines: [null] },
            { type, machines: [{ cpu: "sensor.cpu" }] },
            { type, machines: [{ name: "Vm", parent: ["Host"] }] },
            { type, machines: [{ name: "Box", disks: [null] }] },
            { type, machines: [{ name: "Box", tap_action: "toggle" }] },
            { type, icon_color: "no" },
            { type, machines: [{ name: "Box", disks: [{ name: true }] }] },
        ]) {
            expect(() => card.setConfig(config as never)).toThrow("Invalid configuration");
        }
    });

    it("takes a well-formed configuration", () => {
        const card = new HostsOverviewCard();
        expect(() =>
            card.setConfig({
                type,
                list_rows: 6,
                thresholds: { cpu_warning: 40 },
                machines: [{ name: "Vm", parent: "Host", disks: [{ name: "A" }] }],
            }),
        ).not.toThrow();
    });

    it("takes a key left empty as left out, and a title and names YAML reads as numbers as texts", async () => {
        const machines = [
            { name: 2026, status: "binary_sensor.box", tap_action: null, disks: [{ name: 5, problem: "binary_sensor.disk" }] },
            { name: "Vm", parent: 2026, status: "binary_sensor.box", icon: null, updates: null, disks: null },
        ];
        const config = { title: 7, icon: null, thresholds: null, machines } as unknown as Partial<HostsOverviewCardConfig>;
        for (const layout of LAYOUTS) {
            const { root } = await drawn({ ...config, layout }, { "binary_sensor.box": "on", "binary_sensor.disk": "off" });
            expect(root.querySelector(".look-disc ha-icon")!.getAttribute("icon"), layout).toBe("mdi:server");
            if (layout !== "line") expect(root.querySelector(".look-title")!.textContent!.trim(), layout).toBe("7");
            if (layout !== "line") expect(root.querySelector(".list")!.textContent, layout).toContain("2026");
        }
        expect((await drawn({ title: null, machines: null } as never)).root.querySelector(".look-title")!.textContent!.trim()).toBe(
            "Machines",
        );
    });
});

describe("the size options", () => {
    it("names the old height options that are no longer read", () => {
        const card = new HostsOverviewCard();
        expect(() => card.setConfig({ type, height_mode: "fixed", row_step: "half" } as never)).toThrow("height_mode, row_step");
    });

    it("takes held rows of three or more, and a height in pixels of three rows or more", () => {
        const card = new HostsOverviewCard();
        expect(() => card.setConfig({ type, rows: 2 })).toThrow("at least 3");
        expect(() => card.setConfig({ type, height: 150 })).toThrow("at least 184");
        expect(() => card.setConfig({ type, rows: 3, height: 184 })).not.toThrow();
    });

    it("takes list_rows of one or more whole rows", () => {
        for (const list_rows of [0, 2.5, "4"]) {
            expect(() => new HostsOverviewCard().setConfig({ type, list_rows } as never)).toThrow("Invalid list_rows");
        }
        expect(() => new HostsOverviewCard().setConfig({ type, list_rows: 1 })).not.toThrow();
    });

    it("turns down a layout it doesn't have", () => {
        expect(() => new HostsOverviewCard().setConfig({ type, layout: "tiles" } as never)).toThrow("Invalid layout");
    });

    it("gives each layout its own width, and the line a single row", () => {
        const card = new HostsOverviewCard();
        card.setConfig({ type });
        expect(card.getGridOptions()).toEqual({ columns: 12, min_columns: 12, max_columns: 12, min_rows: 3 });
        card.setConfig({ type, layout: "compact", rows: 5 });
        expect(card.getGridOptions()).toEqual({ columns: 12, min_columns: 9, max_columns: 12, min_rows: 3, rows: 5 });
        card.setConfig({ type, layout: "line" });
        expect(card.getGridOptions()).toEqual({ columns: 12, min_columns: 6, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 });
    });
});

describe("placeSpare", () => {
    it("widens the gaps between parts first, by no more than 4 px each", () => {
        expect(placeSpare(10, { bars: 2, parts: 5, panels: 1 })).toEqual({ part: 2, bar: 0, pad: 0, grown: 10 });
    });

    it("then the gaps between bars, by no more than 6 px each", () => {
        const placed = placeSpare(14, { bars: 3, parts: 1, panels: 1 });
        expect(placed.part).toBe(4);
        expect(placed.bar).toBeCloseTo(10 / 3, 1);
        expect(placeSpare(22, { bars: 3, parts: 1, panels: 1 }).bar).toBe(6);
    });

    it("then the gaps between parts again, by no more than 6 px more", () => {
        expect(placeSpare(26, { bars: 3, parts: 2, panels: 3 })).toEqual({ part: 4, bar: 6, pad: 0, grown: 26 });
        const placed = placeSpare(48, { bars: 3, parts: 2, panels: 3 });
        expect([placed.part, placed.bar]).toEqual([10, 6]);
        expect(placed.pad).toBeCloseTo(10 / 6, 1);
    });

    it("gives the panels' padding whatever the gaps can't take", () => {
        expect(placeSpare(20, { bars: 0, parts: 0, panels: 2 })).toEqual({ part: 0, bar: 0, pad: 5, grown: 20 });
    });

    it("narrows the gaps between bars first, by no more than 3 px each", () => {
        expect(placeSpare(-6, { bars: 3, parts: 4, panels: 3 })).toEqual({ part: 0, bar: -2, pad: 0, grown: -6 });
        expect(placeSpare(-20, { bars: 3, parts: 4, panels: 3 }).bar).toBe(-3);
    });

    it("then the gaps between parts, by no more than 2 px each", () => {
        expect(placeSpare(-7, { bars: 1, parts: 8, panels: 3 })).toEqual({ part: -0.5, bar: -3, pad: 0, grown: -7 });
        expect(placeSpare(-40, { bars: 1, parts: 8, panels: 3 })).toEqual({ part: -2, bar: -3, pad: 0, grown: -19 });
    });

    it("never grows the parts by more than the room, as whole 1/64 px", () => {
        for (const spare of [0.5, 7.3, 33.9, 63.99, -4.1]) {
            const { part, bar, pad, grown } = placeSpare(spare, { bars: 5, parts: 3, panels: 4 });
            expect(grown).toBeLessThanOrEqual(spare);
            for (const value of [part, bar, pad]) expect(Number.isInteger(value * 64)).toBe(true);
        }
    });
});

describe("drawnScale", () => {
    const element = (layout: number, drawn: number) => {
        const part = document.createElement("div");
        part.style.width = `${layout}px`;
        Object.defineProperty(part, "offsetWidth", { value: Math.round(layout) });
        part.getBoundingClientRect = () => ({ width: drawn }) as DOMRect;
        document.body.append(part);
        return part;
    };

    it("is 1 at a width of part pixels, and follows a dialog that opens scaled", () => {
        expect(drawnScale(element(372.46, 372.46))).toBe(1);
        expect(drawnScale(element(400, 320))).toBeCloseTo(0.8);
    });
});

describe("a tooltip opened by a tap", () => {
    async function tapped() {
        const card = new HostsOverviewCard();
        card.setConfig({ type, machines: [{ name: "Box", status: "binary_sensor.box", attention: ["binary_sensor.box_attention"] }] });
        const on = (entity_id: string) => ({ entity_id, state: "on", last_changed: "2026-01-01T00:00:00Z", attributes: {} });
        card.hass = {
            states: { "binary_sensor.box": on("binary_sensor.box"), "binary_sensor.box_attention": on("binary_sensor.box_attention") },
            callService: async () => undefined,
        } as never;
        document.body.append(card);
        await card.updateComplete;
        const root = card.shadowRoot!;
        const tip = root.querySelector<HTMLElement>("ha-card > .tip")!;
        root.querySelector<HTMLElement>("[data-tap]")!.click();
        return { card, root, tip };
    }

    it("goes with a click anywhere else on the page", async () => {
        const { card, tip } = await tapped();
        expect(tip.hidden).toBe(false);
        document.body.click();
        expect(tip.hidden).toBe(true);
        card.remove();
    });

    it("goes with a click elsewhere in the card and with a second tap, and comes back with the next", async () => {
        const { card, root, tip } = await tapped();
        root.querySelector<HTMLElement>("ha-card")!.click();
        expect(tip.hidden).toBe(true);
        const part = root.querySelector<HTMLElement>("[data-tap]")!;
        part.click();
        expect(tip.hidden).toBe(false);
        part.click();
        expect(tip.hidden).toBe(true);
        card.remove();
    });

    it("is gone when the card comes back to the page", async () => {
        const { card, tip } = await tapped();
        card.remove();
        expect(tip.hidden).toBe(true);
    });
});

async function drawn(config: Partial<HostsOverviewCardConfig>, states: Record<string, string> = {}) {
    const card = new HostsOverviewCard();
    card.setConfig({ type, ...config });
    card.hass = {
        locale: { language: "en" },
        callService: async () => undefined,
        states: Object.fromEntries(
            Object.entries(states).map(([entity_id, state]) => [
                entity_id,
                { entity_id, state, last_changed: "2026-01-01T00:00:00Z", attributes: {} },
            ]),
        ),
    };
    document.body.append(card);
    await card.updateComplete;
    const acted: unknown[] = [];
    card.addEventListener("hass-action", (event) => {
        const { config, action } = (event as CustomEvent<{ config: { entity?: string }; action: string }>).detail;
        acted.push([config.entity, action]);
    });
    return { card, root: card.shadowRoot!, acted };
}

const BOX = { name: "Box", status: "binary_sensor.box" };

describe("the icon", () => {
    it("is a server in the state's colour, the user's own or none, in every layout", async () => {
        for (const layout of LAYOUTS) {
            const icon = async (config: Partial<HostsOverviewCardConfig>) => {
                const { root } = await drawn({ layout, machines: [BOX], ...config }, { "binary_sensor.box": "off" });
                const disc = root.querySelector(".look-header .look-disc, .look-line > .look-disc");
                return disc && [disc.querySelector("ha-icon")!.getAttribute("icon"), disc.classList.contains("critical")];
            };
            expect(await icon({}), layout).toEqual(["mdi:server", true]);
            expect(await icon({ icon: "mdi:desktop-classic", icon_color: false }), layout).toEqual(["mdi:desktop-classic", false]);
            expect(await icon({ icon: "" }), layout).toBeNull();
        }
    });
});

describe("a problem", () => {
    it("takes the place of everything but the icon and the title while there are no machines", async () => {
        for (const layout of LAYOUTS) {
            const { root } = await drawn({ layout });
            expect(root.querySelector(".look-middle .look-message-words")?.textContent, layout).toBe(
                "Add the machines in the card's settings",
            );
            expect(root.querySelector(".pill, .list"), layout).toBeNull();
        }
        expect((await drawn({ title: " ", icon: "" })).root.querySelector(".look-header")).toBeNull();
    });

    it("tells of entities that aren't there beside the machines", async () => {
        const machines = [{ ...BOX, cpu: "sensor.gone" }];
        for (const layout of ["full", "compact"] as const) {
            const { root } = await drawn({ layout, machines }, { "binary_sensor.box": "on" });
            expect(root.querySelector(".look-message-words")?.textContent, layout).toBe("Entity not found");
            expect(
                [...root.querySelectorAll(".look-ids div")].map((id) => id.textContent),
                layout,
            ).toEqual(["sensor.gone"]);
            expect(root.querySelector(".panel, .row:not(.heading)"), layout).not.toBeNull();
        }
        const { root } = await drawn({ layout: "line", machines }, { "binary_sensor.box": "on" });
        expect(root.querySelector(".look-rest-long ha-icon")?.getAttribute("title")).toBe("Entity not found\nsensor.gone");
    });
});

describe("a machine's actions", () => {
    afterEach(() => void vi.useRealTimers());

    const toggle = { action: "toggle" };
    const states = { "binary_sensor.box": "on", "binary_sensor.nas": "on" };
    const rows = (root: ShadowRoot) => [...root.querySelectorAll<HTMLElement>(".row:not(.heading)")];

    it("open more-info with a tap at once, and nothing when none does anything or there is nothing to open", async () => {
        const machines = [BOX, { ...BOX, name: "Still", tap_action: { action: "none" } }, { name: "Bare" }];
        const { root, acted } = await drawn({ layout: "compact", machines }, states);
        for (const row of rows(root)) row.click();
        expect(acted).toEqual([["binary_sensor.box", "tap"]]);
        expect(rows(root).map((row) => row.classList.contains("acts"))).toEqual([true, false, false]);
    });

    it("are each machine's own, and a tap on one is no second tap for another", async () => {
        vi.useFakeTimers();
        const machines = [
            { ...BOX, double_tap_action: toggle },
            { name: "NAS", status: "binary_sensor.nas", double_tap_action: toggle },
        ];
        const { root, acted } = await drawn({ layout: "compact", machines }, states);
        const [box, nas] = rows(root);
        box!.click();
        nas!.click();
        nas!.click();
        vi.runOnlyPendingTimers();
        expect(acted).toEqual([["binary_sensor.nas", "double_tap"]]);
    });

    it("offer to wake a machine only while it isn't up", async () => {
        const machines = [{ ...BOX, wake: "button.box_wake" }];
        const wake = async (status: string) =>
            (await drawn({ machines }, { "binary_sensor.box": status, "button.box_wake": "unknown" })).root.querySelector(".wake");
        expect(await wake("off")).not.toBeNull();
        expect(await wake("on")).toBeNull();
    });

    it("hold, but not on a pill with a tooltip of its own", async () => {
        vi.useFakeTimers();
        const { root, acted } = await drawn({ machines: [{ ...BOX, hold_action: toggle }] }, { "binary_sensor.box": "off" });
        const down = () => new PointerEvent("pointerdown", { bubbles: true, composed: true, button: 0 });
        root.querySelector(".pill[data-tap]")!.dispatchEvent(down());
        vi.advanceTimersByTime(600);
        expect(acted).toEqual([]);
        root.querySelector(".who")!.dispatchEvent(down());
        vi.advanceTimersByTime(600);
        expect(acted).toEqual([["binary_sensor.box", "hold"]]);
    });
});

describe("a disk's last self-test", () => {
    it("is dated in the time zone the viewer has chosen", async () => {
        const machines = [{ name: "Box", disks: [{ name: "A", self_test: "sensor.test" }] }];
        const { card, root } = await drawn({ machines }, { "sensor.test": "2026-03-14T11:00:00Z" });
        const dated = async (time_zone: "local" | "server") => {
            card.hass = { ...card.hass!, locale: { language: "en", time_zone }, config: { time_zone: "Pacific/Kiritimati" } };
            await card.updateComplete;
            return root.innerHTML;
        };
        expect(await dated("server")).toContain("3/15");
        expect(await dated("local")).toContain("3/14");
    });
});

describe("a held card a little short of its content", () => {
    const machines = ["A", "B", "C"].map((name) => ({ name, status: "binary_sensor.box", cpu: "sensor.cpu", memory: "sensor.memory" }));

    /** The share of a card that is `short` px short of its machines at their normal gaps, which are scrolled by `scroll`. */
    const shareOf = async (short: number, scroll: number) => {
        // The card is 300 px tall, 40 of it over the list and 16 under it.
        const height = 244 + short;
        const size = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(480);
        const tall = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(300);
        const box = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
            if (this.classList.contains("list")) return { top: 40, bottom: 300, height: 260, width: 480 } as DOMRect;
            if (!this.parentElement?.classList.contains("list")) return { top: 0, bottom: 300, height: 300, width: 480 } as DOMRect;
            const inner = card as unknown as { grown(card: Element): number };
            const drawnHeight = height + inner.grown(card.shadowRoot!.querySelector("ha-card")!);
            return { top: 40 - scroll, bottom: 40 - scroll + drawnHeight, height: drawnHeight, width: 480 } as DOMRect;
        });
        const { card } = await drawn({ machines, height: 300 }, { "binary_sensor.box": "on", "sensor.cpu": "5", "sensor.memory": "6" });
        try {
            for (let frame = 0; frame < 20; frame++) await new Promise(requestAnimationFrame);
            return (card as unknown as { share: number }).share;
        } finally {
            [size, tall, box].forEach((spy) => spy.mockRestore());
            card.remove();
        }
    };

    it("narrows its gaps when that is enough, and leaves them be when it isn't, however far it is scrolled", async () => {
        expect(await shareOf(4, 0)).toBeCloseTo(-4.5);
        for (const scroll of [0, 20, 36, 40]) expect(await shareOf(40, scroll), String(scroll)).toBe(0);
    });
});
