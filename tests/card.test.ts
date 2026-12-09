import { describe, expect, it } from "vitest";

import { HostsOverviewCard, shareFor } from "../src/hosts-overview-card";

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

describe("shareFor", () => {
    it("splits the spare room evenly between lines that grow alike", () => {
        expect(shareFor((share) => 4 * share, 40)).toBeCloseTo(10, 3);
    });

    it("lets a taller column of one tile take the share until a column of two catches up with it", () => {
        // Columns of 183 px (one tile) and 151 px (two tiles) end together at a share of 32, after which the second leads.
        const grown = (share: number) => Math.max(183 + share, 151 + 2 * share) - 183;
        expect(shareFor(grown, 20)).toBeCloseTo(20, 3);
        expect(shareFor(grown, 40)).toBeCloseTo(36, 3);
    });

    it("gives nothing when no line can grow", () => {
        expect(shareFor(() => 0, 30)).toBe(0);
    });
});
