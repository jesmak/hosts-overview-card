import { describe, expect, it } from "vitest";

import { HostsOverviewCard, placeSpare } from "../src/hosts-overview-card";

const type = "custom:hosts-overview-card";

describe("setConfig", () => {
    it("turns down a configuration the card would fail on while drawing", () => {
        const card = new HostsOverviewCard();
        for (const config of [
            { type, thresholds: null },
            { type, machines: [{ name: "Vm", parent: 5 }] },
            { type, machines: [{ name: "Box", disks: [null] }] },
            { type, machines: [{ name: "Box", disks: [{ name: 5 }] }] },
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
        expect(card.getGridOptions()).toEqual({ columns: 12, min_columns: 12, min_rows: 3 });
        card.setConfig({ type, layout: "compact", rows: 5 });
        expect(card.getGridOptions()).toEqual({ columns: 12, min_columns: 9, min_rows: 3, rows: 5 });
        card.setConfig({ type, layout: "line" });
        expect(card.getGridOptions()).toEqual({ columns: 12, min_columns: 6, rows: 1, min_rows: 1, max_rows: 1 });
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

    it("narrows only the gaps between bars, by no more than 3 px each", () => {
        expect(placeSpare(-6, { bars: 3, parts: 4, panels: 3 })).toEqual({ part: 0, bar: -2, pad: 0, grown: -6 });
        expect(placeSpare(-20, { bars: 3, parts: 4, panels: 3 }).bar).toBe(-3);
    });

    it("never grows the parts by more than the room, as whole 1/64 px", () => {
        for (const spare of [0.5, 7.3, 33.9, 63.99, -4.1]) {
            const { part, bar, pad, grown } = placeSpare(spare, { bars: 5, parts: 3, panels: 4 });
            expect(grown).toBeLessThanOrEqual(spare);
            for (const value of [part, bar, pad]) expect(Number.isInteger(value * 64)).toBe(true);
        }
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
