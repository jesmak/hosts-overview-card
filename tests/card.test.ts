import { describe, expect, it } from "vitest";

import { HostsOverviewCard, inkShift } from "../src/hosts-overview-card";

const type = "custom:hosts-overview-card";

describe("setConfig", () => {
    it("turns down a configuration the card would fail on while drawing", () => {
        const card = new HostsOverviewCard();
        for (const config of [
            { type, thresholds: null },
            { type, machines: [{ name: "Vm", parent: 5 }] },
            { type, machines: [{ name: "Box", disks: [null] }] },
        ]) {
            expect(() => card.setConfig(config as never)).toThrow("Invalid configuration");
        }
    });

    it("takes a configuration with all of them in order", () => {
        const card = new HostsOverviewCard();
        expect(() =>
            card.setConfig({ type, thresholds: { cpu_warning: 40 }, machines: [{ name: "Vm", parent: "Host", disks: [{ name: "A" }] }] }),
        ).not.toThrow();
    });
});

describe("inkShift", () => {
    it("moves a glyph drawn low up by its offset", () => {
        // mdi:router-network's ink fills x 2–22 and y 9–23.
        expect(inkShift({ x: 2, y: 9, width: 20, height: 14 })).toEqual([0, -4 / 24]);
    });

    it("leaves a centred glyph where it is", () => {
        expect(inkShift({ x: 3, y: 1, width: 18, height: 22 })).toEqual([0, 0]);
    });
});
