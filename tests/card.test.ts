import { describe, expect, it } from "vitest";

import { HostsOverviewCard } from "../src/hosts-overview-card";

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
