import { describe, expect, it } from "vitest";

import { HostsOverviewCardEditor, bottomSchema, machineSchema, renameHost, tidyConfig, tidyMachine, topSchema } from "../src/editor";
import type { HassEntity, HomeAssistant } from "../src/hass";
import {
    countsOf,
    detailsOf,
    flagOf,
    levelOf,
    machineOf,
    machinesOf,
    memorySplit,
    missingOf,
    numberOf,
    stateOf,
    statusOf,
    textsOf,
    watchedOf,
    worstFirst,
} from "../src/hosts";
import type { HostsOverviewCardConfig, MachineConfig } from "../src/types";

function entity(entity_id: string, state: string, attributes: Record<string, unknown> = {}): HassEntity {
    return { entity_id, state, last_changed: "2026-01-01T00:00:00Z", attributes };
}

function hassWith(...states: HassEntity[]): HomeAssistant {
    return {
        states: Object.fromEntries(states.map((s) => [s.entity_id, s])),
        callService: async () => undefined,
    };
}

const reading = (used: string, usedUnit: string, total: string, totalUnit: string) =>
    machineOf(
        hassWith(
            entity("sensor.used", used, { unit_of_measurement: usedUnit }),
            entity("sensor.total", total, { unit_of_measurement: totalUnit }),
        ),
        { name: "Box", disk_used: "sensor.used", disk_total: "sensor.total" },
    ).disk;

const config = (machines: HostsOverviewCardConfig["machines"]): HostsOverviewCardConfig => ({
    type: "custom:hosts-overview-card",
    machines,
});

describe("numberOf and statusOf", () => {
    it("read numbers only from numeric states", () => {
        expect(numberOf(entity("sensor.a", "12.5"))).toBe(12.5);
        expect(numberOf(entity("sensor.a", "unavailable"))).toBeUndefined();
        expect(numberOf(entity("sensor.a", ""))).toBeUndefined();
        expect(numberOf(undefined)).toBeUndefined();
    });

    it("tell up from down and leave the rest unknown", () => {
        expect(statusOf(entity("binary_sensor.a", "on"))).toBe("up");
        expect(statusOf(entity("sensor.a", "running"))).toBe("up");
        expect(statusOf(entity("binary_sensor.a", "off"))).toBe("down");
        expect(statusOf(entity("binary_sensor.a", "unavailable"))).toBe("unknown");
        expect(statusOf(undefined)).toBe("unknown");
    });
});

describe("levelOf", () => {
    it("uses the defaults, and a threshold of the configuration over them", () => {
        expect(levelOf(49, "cpu")).toBe("ok");
        expect(levelOf(50, "cpu")).toBe("warning");
        expect(levelOf(80, "cpu")).toBe("critical");
        for (const [metric, warning, critical] of [
            ["memory", 80, 90],
            ["disk", 80, 90],
            ["swap", 50, 80],
            ["temperature", 60, 75],
        ] as const) {
            expect(levelOf(warning - 1, metric)).toBe("ok");
            expect(levelOf(warning, metric)).toBe("warning");
            expect(levelOf(critical, metric)).toBe("critical");
        }
        expect(levelOf(96, "memory", { memory_critical: 98 })).toBe("warning");
        expect(levelOf(30, "memory", { memory_warning: 25 })).toBe("warning");
    });
});

describe("textsOf", () => {
    it("takes a text or a list of texts and drops the empty ones", () => {
        expect(textsOf(" A new kernel ")).toEqual(["A new kernel"]);
        expect(textsOf(["one", "", 3, "two"])).toEqual(["one", "two"]);
        expect(textsOf(undefined)).toEqual([]);
    });
});

describe("machineOf", () => {
    it("works a percentage out from used and total in different byte units, and keeps the amounts only in one unit", () => {
        const hass = hassWith(
            entity("sensor.used", "8", { unit_of_measurement: "GiB" }),
            entity("sensor.total", "17179869184", { unit_of_measurement: "B" }),
        );
        const machine = machineOf(hass, { name: "Nas", memory_used: "sensor.used", memory_total: "sensor.total" });
        expect(machine.memory?.value).toBeCloseTo(50);
        expect(machine.memory?.used).toBeUndefined();
        expect(machine.memoryBytes).toBe(17179869184);
    });

    it("takes the percentage from its own sensor and the amounts beside it", () => {
        const hass = hassWith(
            entity("sensor.pct", "81.4"),
            entity("sensor.used", "110", { unit_of_measurement: "GB" }),
            entity("sensor.total", "135", { unit_of_measurement: "GB" }),
        );
        const machine = machineOf(hass, { name: "Host", memory: "sensor.pct", memory_used: "sensor.used", memory_total: "sensor.total" });
        expect(machine.memory).toEqual({ value: 81.4, level: "warning", used: 110, total: 135, unit: "GB" });
    });

    it("leaves out a reading with no value and never divides amounts of unknown units", () => {
        const hass = hassWith(
            entity("sensor.cpu", "unavailable"),
            entity("sensor.used", "3", { unit_of_measurement: "apples" }),
            entity("sensor.total", "4", { unit_of_measurement: "pears" }),
        );
        const machine = machineOf(hass, { name: "Box", cpu: "sensor.cpu", disk_used: "sensor.used", disk_total: "sensor.total" });
        expect(machine.cpu).toBeUndefined();
        expect(machine.disk).toBeUndefined();
    });

    it("divides amounts in the same unit, whatever it is, and keeps them", () => {
        expect(reading("3", "apples", "4", "apples")).toEqual({ value: 75, level: "ok", used: 3, total: 4, unit: "apples" });
    });

    it("leaves out a reading and its amounts when the total is zero", () => {
        expect(reading("0", "GB", "0", "GB")).toBeUndefined();
        const hass = hassWith(
            entity("sensor.pct", "0"),
            entity("sensor.used", "0", { unit_of_measurement: "GB" }),
            entity("sensor.total", "0", { unit_of_measurement: "GB" }),
        );
        const machine = machineOf(hass, { name: "Box", disk: "sensor.pct", disk_used: "sensor.used", disk_total: "sensor.total" });
        expect(machine.disk).toEqual({ value: 0, level: "ok" });
    });

    it("lists only the updates that are on, takes its version from the first, and counts packages and security updates", () => {
        const hass = hassWith(
            entity("update.os", "on", { title: "Example OS", installed_version: "1.2", latest_version: "1.3" }),
            entity("update.app", "off", { title: "App", installed_version: "4", latest_version: "4" }),
            entity("sensor.packages", "9", { security: 2 }),
        );
        const machine = machineOf(hass, {
            name: "Kiosk",
            updates: ["update.os", "update.app"],
            packages: "sensor.packages",
            packages_security_attribute: "security",
        });
        expect(machine.updates).toEqual([{ entity: "update.os", title: "Example OS", latest: "1.3" }]);
        expect(machine.version).toBe("1.2");
        expect(machine.packages).toBe(9);
        expect(machine.security).toBe(2);
    });

    it("gives the reasons of the attention sensors that are on", () => {
        const hass = hassWith(
            entity("binary_sensor.reboot", "on", { why: ["A new kernel is installed"] }),
            entity("binary_sensor.health", "off", { why: "Not shown" }),
        );
        const machine = machineOf(hass, {
            name: "Vm",
            attention: ["binary_sensor.reboot", "binary_sensor.health"],
            attention_attribute: "why",
        });
        expect(machine.attention).toBe(true);
        expect(machine.reasons).toEqual(["A new kernel is installed"]);
    });

    it("reads the mounts from a map of numbers and skips what isn't one", () => {
        const hass = hassWith(entity("binary_sensor.health", "off", { mounts: { "/": 9, "/data": "85", "/bad": null, "/odd": "x" } }));
        const machine = machineOf(hass, { name: "Vm", mounts: "binary_sensor.health", mounts_attribute: "mounts" });
        expect(machine.mounts).toEqual([
            { path: "/", reading: { value: 9, level: "ok" } },
            { path: "/data", reading: { value: 85, level: "warning" } },
        ]);
    });

    it("names a disk by its problem sensor when it has no name, and lists its problems only while it has one", () => {
        const hass = hassWith(
            entity("binary_sensor.disk_a", "on", { friendly_name: "Disk A", problems: ["8 reallocated sectors"] }),
            entity("binary_sensor.disk_b", "off", { problems: ["old"] }),
            entity("sensor.disk_b_temp", "41", { unit_of_measurement: "°C" }),
        );
        const machine = machineOf(hass, {
            name: "Host",
            disks: [
                { problem: "binary_sensor.disk_a", problem_attribute: "problems" },
                { name: "B", problem: "binary_sensor.disk_b", problem_attribute: "problems", temperature: "sensor.disk_b_temp" },
            ],
        });
        expect(machine.disks[0]).toMatchObject({ name: "Disk A", problem: true, problems: ["8 reallocated sectors"] });
        const named = machineOf(
            { ...hass, formatEntityName: () => "Host Disk A" },
            { name: "Host", disks: [{ problem: "binary_sensor.disk_a" }] },
        );
        expect(named.disks[0]!.name).toBe("Host Disk A");
        expect(machine.disks[1]).toMatchObject({ name: "B", problem: false, problems: [], temperature: { value: 41, level: "ok" } });
    });
});

describe("machinesOf", () => {
    const hass = hassWith();

    it("nests guests under the host they name and keeps the rest apart, in the configuration's order", () => {
        const { hosts, others } = machinesOf(
            hass,
            config([
                { name: "Router" },
                { name: "Host" },
                { name: "Vm 1", parent: "Host" },
                { name: "Vm 2", parent: " Host " },
                { name: "Lost", parent: "Nowhere" },
            ]),
        );
        expect(hosts.map((h) => h.name)).toEqual(["Host"]);
        expect(hosts[0]!.guests.map((g) => g.name)).toEqual(["Vm 1", "Vm 2"]);
        expect(others.map((o) => o.name)).toEqual(["Router", "Lost"]);
    });

    it("nests one level deep and never under the machine itself", () => {
        const { hosts, others } = machinesOf(
            hass,
            config([{ name: "Host" }, { name: "Vm", parent: "Host" }, { name: "Inner", parent: "Vm" }, { name: "Self", parent: "Self" }]),
        );
        expect(hosts[0]!.guests.map((g) => g.name)).toEqual(["Vm"]);
        expect(others.map((o) => o.name)).toEqual(["Inner", "Self"]);
    });

    it("skips a machine without a name", () => {
        expect(machinesOf(hass, config([{ name: " " }, { name: "Box" }])).others.map((o) => o.name)).toEqual(["Box"]);
    });
});

describe("memorySplit", () => {
    it("gives each guest of known size its share of the host and the rest as free", () => {
        const hass = hassWith(
            entity("sensor.host", "100", { unit_of_measurement: "GB" }),
            entity("sensor.a", "25", { unit_of_measurement: "GB" }),
            entity("sensor.b", "50000", { unit_of_measurement: "MB" }),
        );
        const { hosts } = machinesOf(
            hass,
            config([
                { name: "Host", memory_total: "sensor.host" },
                { name: "A", parent: "Host", memory_total: "sensor.a" },
                { name: "B", parent: "Host", memory_total: "sensor.b" },
                { name: "C", parent: "Host" },
            ]),
        );
        const split = memorySplit(hosts[0]!)!;
        expect(split.shares.map((s) => [s.guest.name, s.share])).toEqual([
            ["A", 0.25],
            ["B", 0.5],
        ]);
        expect(split.free).toBeCloseTo(0.25);
    });

    it("is undefined without the host's total or any guest's", () => {
        const hass = hassWith(
            entity("sensor.host", "100", { unit_of_measurement: "GB" }),
            entity("sensor.a", "25", { unit_of_measurement: "GB" }),
        );
        const noGuestTotal = machinesOf(
            hass,
            config([
                { name: "Host", memory_total: "sensor.host" },
                { name: "A", parent: "Host" },
            ]),
        );
        expect(memorySplit(noGuestTotal.hosts[0]!)).toBeUndefined();
        const noHostTotal = machinesOf(hass, config([{ name: "Host" }, { name: "A", parent: "Host", memory_total: "sensor.a" }]));
        expect(memorySplit(noHostTotal.hosts[0]!)).toBeUndefined();
    });
});

describe("flagOf", () => {
    it("is critical for a guest down or a disk with a problem, a warning for an update, packages or attention, and ok otherwise", () => {
        const hass = hassWith(
            entity("binary_sensor.vm", "off"),
            entity("sensor.packages", "3"),
            entity("update.os", "on"),
            entity("binary_sensor.reboot", "on"),
            entity("binary_sensor.disk", "on"),
            entity("binary_sensor.ok", "on"),
        );
        const { hosts, others } = machinesOf(
            hass,
            config([
                { name: "Host" },
                { name: "Vm", parent: "Host", status: "binary_sensor.vm" },
                { name: "Old", packages: "sensor.packages" },
                { name: "Outdated", updates: ["update.os"] },
                { name: "Tired", attention: ["binary_sensor.reboot"] },
                { name: "Broken", disks: [{ problem: "binary_sensor.disk" }] },
                { name: "Fine", status: "binary_sensor.ok" },
            ]),
        );
        expect(flagOf(hosts[0]!)).toBe("critical");
        expect(others.map((o) => flagOf(o))).toEqual(["warning", "warning", "warning", "critical", "ok"]);
    });

    it("raises a host by what its guests have", () => {
        const hass = hassWith(entity("sensor.packages", "3"), entity("binary_sensor.ok", "on"));
        const { hosts } = machinesOf(
            hass,
            config([
                { name: "Host", status: "binary_sensor.ok" },
                { name: "Vm", parent: "Host", packages: "sensor.packages" },
            ]),
        );
        expect(flagOf(hosts[0]!)).toBe("warning");
    });
});

describe("detailsOf", () => {
    it("tells a guest down, each disk problem, each reason or the attention alone, then each update and the packages", () => {
        const hass = hassWith(
            entity("binary_sensor.vm", "off"),
            entity("binary_sensor.disk", "on"),
            entity("binary_sensor.reboot", "on", { reasons: ["New kernel", "New libc"] }),
            entity("binary_sensor.plain", "on"),
            entity("update.os", "on", { title: "OS", latest_version: "2.0" }),
            entity("sensor.packages", "3"),
        );
        const { hosts } = machinesOf(
            hass,
            config([
                {
                    name: "Host",
                    packages: "sensor.packages",
                    attention: ["binary_sensor.reboot"],
                    attention_attribute: "reasons",
                    disks: [{ name: "A", problem: "binary_sensor.disk" }],
                },
                { name: "Vm", parent: "Host", status: "binary_sensor.vm", updates: ["update.os"] },
                { name: "Box", parent: "Host", attention: ["binary_sensor.plain"] },
            ]),
        );
        const details = detailsOf(hosts[0]!).map((detail) => [
            detail.kind,
            detail.machine.name,
            detail.kind === "attention" ? detail.reason : detail.kind === "disk" ? detail.disk.name : undefined,
        ]);
        expect(details).toEqual([
            ["down", "Vm", undefined],
            ["disk", "Host", "A"],
            ["attention", "Host", "New kernel"],
            ["attention", "Host", "New libc"],
            ["attention", "Box", undefined],
            ["update", "Vm", undefined],
            ["packages", "Host", undefined],
        ]);
    });

    it("tells a machine that is down first", () => {
        const hass = hassWith(entity("binary_sensor.host", "off"), entity("update.os", "on", { title: "OS", latest_version: "2.0" }));
        const { others } = machinesOf(hass, config([{ name: "Box", status: "binary_sensor.host", updates: ["update.os"] }]));
        expect(detailsOf(others[0]!).map((detail) => [detail.kind, detail.machine.name])).toEqual([
            ["down", "Box"],
            ["update", "Box"],
        ]);
    });
});

describe("stateOf", () => {
    const hass = hassWith(
        entity("binary_sensor.off", "off"),
        entity("binary_sensor.on", "on"),
        entity("update.os", "on"),
        entity("sensor.packages", "2"),
    );
    const host = (own: object, ...guests: object[]) =>
        machinesOf(
            hass,
            config([
                { name: "Host", ...own },
                ...guests.map((guest, index) => ({ name: `Vm${index}`, parent: "Host", ...guest })),
                // A guest that is fine, so the host is one even when the others say nothing.
                { name: "Fine", parent: "Host" },
            ]),
        ).hosts[0]!;

    it("names the worst of down, a disk problem, a guest down, attention and updates, in that order", () => {
        const disk = { disks: [{ problem: "binary_sensor.on" }] };
        const down = { status: "binary_sensor.off" };
        const attention = { attention: ["binary_sensor.on"] };
        expect(stateOf(host({ ...down, ...disk }, down))).toBe("down");
        expect(stateOf(host({ updates: ["update.os"] }, down, disk))).toBe("disk");
        expect(stateOf(host(attention, down))).toBe("guest_down");
        expect(stateOf(host({ packages: "sensor.packages" }, attention))).toBe("attention");
        expect(stateOf(host({}, { packages: "sensor.packages" }))).toBe("updates");
        expect(stateOf(host({}))).toBeUndefined();
    });
});

describe("countsOf and worstFirst", () => {
    const hass = hassWith(entity("binary_sensor.off", "off"), entity("binary_sensor.on", "on"), entity("update.os", "on"));
    const machines = machinesOf(
        hass,
        config([
            { name: "Host", updates: ["update.os"] },
            { name: "Vm", parent: "Host", status: "binary_sensor.off", attention: ["binary_sensor.on"] },
            { name: "Kiosk", attention: ["binary_sensor.on"] },
            { name: "Desk", status: "binary_sensor.on" },
        ]),
    );

    it("counts every guest as a machine, and a broken machine only among the problems", () => {
        expect(countsOf(machines)).toEqual({ problems: 1, waiting: 2 });
    });

    it("puts the machines in the fixed order, each by its own state, and keeps the card's order among equals", () => {
        expect(worstFirst(machines).map((m) => m.name)).toEqual(["Vm", "Kiosk", "Host", "Desk"]);
    });
});

describe("since", () => {
    it("is when a machine that is down last changed, and nothing while it is up", () => {
        const down = { ...entity("binary_sensor.off", "off"), last_changed: "2026-03-01T10:00:00Z" };
        expect(machineOf(hassWith(down), { name: "Box", status: "binary_sensor.off" }).since).toBe(Date.parse("2026-03-01T10:00:00Z"));
        expect(machineOf(hassWith(entity("binary_sensor.on", "on")), { name: "Box", status: "binary_sensor.on" }).since).toBeUndefined();
    });
});

describe("watchedOf", () => {
    it("lists every entity the machines name", () => {
        expect(
            watchedOf(
                config([
                    {
                        name: "Host",
                        cpu: "sensor.cpu",
                        updates: ["update.a"],
                        attention: ["binary_sensor.b"],
                        disks: [{ problem: "binary_sensor.c", self_test: "sensor.d" }],
                    },
                ]),
            ).sort(),
        ).toEqual(["binary_sensor.b", "binary_sensor.c", "sensor.cpu", "sensor.d", "update.a"]);
    });
});

describe("renameHost", () => {
    const machines = [{ name: "Server" }, { name: "Vm", parent: "Host" }, { name: "Other", parent: "Elsewhere" }];

    it("moves the guests of the old name to the new one", () => {
        expect(renameHost(machines, 0, "Host", "Server").map((m) => m.parent)).toEqual([undefined, "Server", "Elsewhere"]);
    });

    it("moves nothing while the new name is empty, or while another machine has either name", () => {
        expect(renameHost(machines, 0, "Host", "")).toBe(machines);
        expect(renameHost(machines, 0, "Host", "Other")).toBe(machines);
        expect(renameHost([...machines, { name: "Host" }], 0, "Host", "Server").map((m) => m.parent)).toEqual([
            undefined,
            "Host",
            "Elsewhere",
            undefined,
        ]);
    });
});

describe("the editor's tidying", () => {
    it("drops a machine's empty fields and empty disks, the name first", () => {
        const tidied = tidyMachine({
            cpu: "sensor.cpu",
            name: "Box",
            icon: "",
            updates: [],
            disks: [{ name: "" }, { name: "A", problem: "" }],
        } as never);
        expect(tidied).toEqual({ name: "Box", cpu: "sensor.cpu", disks: [{ name: "A" }] });
        expect(Object.keys(tidied)[0]).toBe("name");
    });

    it("keeps only the thresholds that differ from the defaults", () => {
        const base = { type: "custom:hosts-overview-card" };
        expect(tidyConfig({ ...base, thresholds: { cpu_warning: 50, memory_critical: 98 } }).thresholds).toEqual({
            memory_critical: 98,
        });
        expect("thresholds" in tidyConfig({ ...base, thresholds: { cpu_warning: 50 } })).toBe(false);
    });

    it("takes a host's guests along when its new name passes through another machine's", () => {
        const editor = new HostsOverviewCardEditor();
        const type = "custom:hosts-overview-card";
        editor.setConfig({ type, machines: [{ name: "pve" }, { name: "server" }, { name: "Vm", parent: "server" }] });
        const inner = editor as unknown as {
            setMachine(index: number, value: MachineConfig): void;
            config: HostsOverviewCardConfig;
        };
        const parents = ["", "p", "pv", "pve", "pve2"].map((name) => {
            inner.setMachine(1, { name });
            return inner.config.machines![2]!.parent;
        });
        expect(parents).toEqual(["server", "p", "pv", "pv", "pve2"]);
    });

    it("drops the defaults and an empty machine list, and keeps an empty title, one of a space and an empty icon", () => {
        const type = "custom:hosts-overview-card";
        const defaults = {
            layout: "full",
            title: undefined,
            icon: "mdi:server",
            icon_color: true,
            machines: [],
            list_rows: undefined,
        } as const;
        expect(tidyConfig({ type, ...defaults, machines: [] })).toEqual({ type });
        const own = { type, layout: "line", title: " ", icon: "", icon_color: false } as const;
        expect(tidyConfig(own)).toEqual(own);
        expect(tidyConfig({ type, title: "" })).toEqual({ type, title: "" });
    });
});

describe("the editor's forms around the machines", () => {
    const names = (schema: unknown[]) => schema.map((entry) => (entry as { name: string }).name);

    it("offers the title only on a layout with a header", () => {
        expect(names(topSchema(false, true, (key) => key))).toEqual(["layout", "title", "icon", "icon_color"]);
        expect(names(topSchema(true, true, (key) => key))).toEqual(["layout", "icon", "icon_color"]);
    });

    it("offers the icon's colour only while there is an icon", () => {
        expect(names(topSchema(false, false, (key) => key))).toEqual(["layout", "title", "icon"]);
    });

    it("offers list_rows after the thresholds, only on a layout with a list, on a card that follows its content", () => {
        expect(names(bottomSchema(false, false))).toEqual(["thresholds", "list_rows"]);
        expect(names(bottomSchema(false, true))).toEqual(["thresholds"]);
        expect(names(bottomSchema(true, false))).toEqual(["thresholds"]);
    });
});

describe("the editor's machine form", () => {
    const hasParent = (machines: { name: string; parent?: string }[], index: number) =>
        machineSchema(machines, index, (key) => key).some((entry) => (entry as { name?: string }).name === "parent");

    it("offers no parent to a host with guests, unless it has one to clear", () => {
        expect(hasParent([{ name: "Host" }, { name: "Vm", parent: "Host" }], 0)).toBe(false);
        expect(
            hasParent(
                [
                    { name: "Host", parent: "Other" },
                    { name: "Vm", parent: "Host" },
                ],
                0,
            ),
        ).toBe(true);
        expect(hasParent([{ name: "Host" }, { name: "Vm", parent: "Host" }], 1)).toBe(true);
        expect(hasParent([{ name: "Box" }, { name: "Other" }], 0)).toBe(true);
    });
});

describe("entities Home Assistant doesn't have", () => {
    const machines = [
        { name: "Box", status: "binary_sensor.box", cpu: "sensor.gone", wake: "button.gone", disks: [{ temperature: "sensor.gone" }] },
    ];

    it("are named once each, and one that is unavailable is there", () => {
        const hass = hassWith(entity("binary_sensor.box", "unavailable"));
        expect(missingOf(hass, config(machines))).toEqual(["sensor.gone", "button.gone"]);
        expect(missingOf(hass, config(undefined))).toEqual([]);
    });

    it("give a machine no wake button", () => {
        expect(machineOf(hassWith(), machines[0]!).wake).toBeUndefined();
        expect(machineOf(hassWith(entity("button.gone", "unknown")), machines[0]!).wake).toBe("button.gone");
    });
});
