/**
 * The machines as the card shows them, read from Home Assistant's states: each part's value and how worrying it is, the
 * guests nested under their host, and what needs a look.
 */
import { DEFAULT_THRESHOLDS } from "./const";
import type { HassEntity, HomeAssistant } from "./hass";
import type { DiskConfig, HostsOverviewCardConfig, MachineConfig, Metric, Thresholds } from "./types";

export type Level = "ok" | "warning" | "critical";

export type Status = "up" | "down" | "unknown";

/** A percentage with its level, and the amounts behind it when the configuration names them. */
export interface Reading {
    value: number;
    level: Level;
    used?: number;
    total?: number;
    unit?: string;
}

export interface DiskView {
    name: string;
    /** The entity its more-info opens. */
    entity?: string;
    problem: boolean;
    problems: string[];
    temperature?: Reading;
    /** When its last self-test ran, in milliseconds. */
    selfTest?: number;
}

export interface UpdateView {
    entity: string;
    title: string;
    latest: string;
}

interface MountView {
    path: string;
    reading: Reading;
}

export interface MachineView {
    /** Its settings, the same object from one render to the next, and the tap actions in them. */
    config: MachineConfig;
    name: string;
    icon?: string;
    /** The entity its more-info opens. */
    entity?: string;
    status: Status;
    /** While it is down, when its status entity last changed, in milliseconds. A restart of Home Assistant resets it. */
    since?: number;
    cpu?: Reading;
    memory?: Reading;
    disk?: Reading;
    swap?: Reading;
    load?: number;
    temperature?: Reading;
    /** When it booted, in milliseconds. */
    booted?: number;
    version?: string;
    updates: UpdateView[];
    packages: number;
    security: number;
    /** Whether an attention sensor is on, and why, when its attribute says. */
    attention: boolean;
    reasons: string[];
    mounts: MountView[];
    wake?: string;
    disks: DiskView[];
    /** Its memory in bytes, for the share each guest takes of its host. */
    memoryBytes?: number;
    guests: MachineView[];
}

export interface Machines {
    /** Machines with guests, each with its guests. */
    hosts: MachineView[];
    /** The rest, which neither run others nor run on one of the card's. */
    others: MachineView[];
}

const UP = ["on", "home", "running", "online", "up", "connected"];
const DOWN = ["off", "not_home", "stopped", "offline", "down", "disconnected"];

const BYTES: Record<string, number> = {
    B: 1,
    kB: 1e3,
    KB: 1e3,
    MB: 1e6,
    GB: 1e9,
    TB: 1e12,
    KiB: 2 ** 10,
    MiB: 2 ** 20,
    GiB: 2 ** 30,
    TiB: 2 ** 40,
};

/** A state as a number, or undefined when it has none (unavailable, unknown, not a number). */
export function numberOf(state: HassEntity | undefined): number | undefined {
    if (!state || state.state.trim() === "") return undefined;
    const value = Number(state.state);
    return Number.isFinite(value) ? value : undefined;
}

export function levelOf(value: number, metric: Metric, thresholds: Thresholds = {}): Level {
    const critical = thresholds[`${metric}_critical`] ?? DEFAULT_THRESHOLDS[`${metric}_critical`];
    const warning = thresholds[`${metric}_warning`] ?? DEFAULT_THRESHOLDS[`${metric}_warning`];
    return value >= critical ? "critical" : value >= warning ? "warning" : "ok";
}

/** An attribute that holds a text or a list of texts, as a list. */
export function textsOf(value: unknown): string[] {
    if (typeof value === "string") return value.trim() ? [value.trim()] : [];
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && v.trim() !== "").map((v) => v.trim()) : [];
}

export function statusOf(state: HassEntity | undefined): Status {
    const value = state?.state.toLowerCase();
    return value && UP.includes(value) ? "up" : value && DOWN.includes(value) ? "down" : "unknown";
}

/** A timestamp state in milliseconds. */
function timeOf(state: HassEntity | undefined): number | undefined {
    if (!state) return undefined;
    const time = Date.parse(state.state);
    return Number.isFinite(time) ? time : undefined;
}

const unitOf = (state: HassEntity | undefined) =>
    typeof state?.attributes.unit_of_measurement === "string" ? state.attributes.unit_of_measurement : undefined;

/** An amount in bytes, when its unit is one of bytes. */
function bytesOf(state: HassEntity | undefined): number | undefined {
    const value = numberOf(state);
    const factor = BYTES[unitOf(state) ?? ""];
    return value === undefined || factor === undefined ? undefined : value * factor;
}

/** A percentage from its own sensor, or worked out from the used and total amounts, with the amounts when they are given. */
function readingOf(
    hass: HomeAssistant,
    metric: Metric,
    thresholds: Thresholds,
    percent?: string,
    used?: string,
    total?: string,
): Reading | undefined {
    const usedState = used ? hass.states[used] : undefined;
    const totalState = total ? hass.states[total] : undefined;
    const usedValue = numberOf(usedState);
    const totalValue = numberOf(totalState);
    // Two amounts compare only in the same unit, or both in bytes.
    const usedBytes = bytesOf(usedState);
    const totalBytes = bytesOf(totalState);
    const ratio =
        usedBytes !== undefined && totalBytes !== undefined
            ? usedBytes / totalBytes
            : usedValue !== undefined && totalValue !== undefined && unitOf(usedState) === unitOf(totalState)
              ? usedValue / totalValue
              : undefined;
    const value = percent ? numberOf(hass.states[percent]) : ratio !== undefined && Number.isFinite(ratio) ? ratio * 100 : undefined;
    if (value === undefined) return undefined;
    const reading: Reading = { value, level: levelOf(value, metric, thresholds) };
    if (usedValue !== undefined && totalValue !== undefined && totalValue > 0 && unitOf(usedState) === unitOf(totalState)) {
        reading.used = usedValue;
        reading.total = totalValue;
        reading.unit = unitOf(totalState);
    }
    return reading;
}

function temperatureOf(hass: HomeAssistant, entity: string | undefined, thresholds: Thresholds): Reading | undefined {
    const value = entity ? numberOf(hass.states[entity]) : undefined;
    return value === undefined
        ? undefined
        : { value, level: levelOf(value, "temperature", thresholds), unit: unitOf(hass.states[entity!]) };
}

/** An entity's name as the frontend composes it from its device's and its own, or its friendly name before that. */
function nameOf(hass: HomeAssistant, state: HassEntity | undefined): string {
    if (!state) return "";
    const name = hass.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }]) || state.attributes.friendly_name;
    return typeof name === "string" ? name.trim() : "";
}

function diskOf(hass: HomeAssistant, disk: DiskConfig, index: number, thresholds: Thresholds): DiskView {
    const problemState = disk.problem ? hass.states[disk.problem] : undefined;
    const problem = problemState?.state === "on";
    return {
        name: disk.name?.trim() || nameOf(hass, problemState) || `#${index + 1}`,
        entity: disk.problem ?? disk.temperature ?? disk.self_test,
        problem,
        problems: problem && disk.problem_attribute ? textsOf(problemState?.attributes[disk.problem_attribute]) : [],
        temperature: temperatureOf(hass, disk.temperature, thresholds),
        selfTest: disk.self_test ? timeOf(hass.states[disk.self_test]) : undefined,
    };
}

function updatesOf(hass: HomeAssistant, entities: string[]): UpdateView[] {
    return entities.flatMap((entity) => {
        const state = hass.states[entity];
        if (state?.state !== "on") return [];
        // An entity without a name is its ID in words, as in Home Assistant.
        const title = state.attributes.title ?? (nameOf(hass, state) || entity.slice(entity.indexOf(".") + 1).replaceAll("_", " "));
        return [{ entity, title: String(title), latest: String(state.attributes.latest_version ?? "") }];
    });
}

function mountsOf(hass: HomeAssistant, machine: MachineConfig, thresholds: Thresholds): MountView[] {
    if (!machine.mounts || !machine.mounts_attribute) return [];
    const map = hass.states[machine.mounts]?.attributes[machine.mounts_attribute];
    if (!map || typeof map !== "object" || Array.isArray(map)) return [];
    return Object.entries(map as Record<string, unknown>).flatMap(([path, raw]) => {
        const value = typeof raw === "number" || (typeof raw === "string" && raw.trim() !== "") ? Number(raw) : NaN;
        return Number.isFinite(value) ? [{ path, reading: { value, level: levelOf(value, "disk", thresholds) } }] : [];
    });
}

export function machineOf(hass: HomeAssistant, machine: MachineConfig, thresholds: Thresholds = {}): MachineView {
    const updates = machine.updates ?? [];
    const attention = (machine.attention ?? []).map((entity) => hass.states[entity]).filter((state) => state?.state === "on");
    const packagesState = machine.packages ? hass.states[machine.packages] : undefined;
    const security = machine.packages_security_attribute ? Number(packagesState?.attributes[machine.packages_security_attribute]) : NaN;
    const version = updates.length ? hass.states[updates[0]!]?.attributes.installed_version : undefined;
    const load = machine.load ? numberOf(hass.states[machine.load]) : undefined;
    const memoryTotal = machine.memory_total ? hass.states[machine.memory_total] : undefined;
    const statusState = machine.status ? hass.states[machine.status] : undefined;
    const status = machine.status ? statusOf(statusState) : "unknown";
    const since = status === "down" ? Date.parse(statusState?.last_changed ?? "") : NaN;
    return {
        config: machine,
        name: machine.name,
        icon: machine.icon,
        entity: machine.status ?? machine.cpu ?? machine.memory ?? machine.disk ?? updates[0],
        status,
        since: Number.isFinite(since) ? since : undefined,
        cpu: readingOf(hass, "cpu", thresholds, machine.cpu),
        memory: readingOf(hass, "memory", thresholds, machine.memory, machine.memory_used, machine.memory_total),
        disk: readingOf(hass, "disk", thresholds, machine.disk, machine.disk_used, machine.disk_total),
        swap: readingOf(hass, "swap", thresholds, machine.swap),
        load,
        temperature: temperatureOf(hass, machine.temperature, thresholds),
        booted: machine.last_boot ? timeOf(hass.states[machine.last_boot]) : undefined,
        version: typeof version === "string" && version ? version : undefined,
        updates: updatesOf(hass, updates),
        packages: Math.max(0, numberOf(packagesState) ?? 0),
        security: Number.isFinite(security) ? Math.max(0, security) : 0,
        attention: attention.length > 0,
        reasons: machine.attention_attribute ? attention.flatMap((state) => textsOf(state!.attributes[machine.attention_attribute!])) : [],
        mounts: mountsOf(hass, machine, thresholds),
        wake: machine.wake && hass.states[machine.wake] ? machine.wake : undefined,
        disks: (machine.disks ?? []).map((disk, index) => diskOf(hass, disk, index, thresholds)),
        memoryBytes: bytesOf(memoryTotal),
        guests: [],
    };
}

/**
 * Every machine of the configuration, guests under the host they name. A guest names a host by its name, and only a
 * machine that runs on no other can be one, so the card nests one level deep.
 */
export function machinesOf(hass: HomeAssistant, config: HostsOverviewCardConfig): Machines {
    const configs = (config.machines ?? []).filter((machine) => machine?.name?.trim());
    const topNames = new Set(configs.filter((machine) => !machine.parent?.trim()).map((machine) => machine.name.trim()));
    const views = configs.map((machine) => machineOf(hass, machine, config.thresholds));
    const byName = new Map<string, MachineView>();
    configs.forEach((machine, index) => {
        if (!machine.parent?.trim() && !byName.has(machine.name.trim())) byName.set(machine.name.trim(), views[index]!);
    });
    const nested = new Set<MachineView>();
    configs.forEach((machine, index) => {
        const parent = machine.parent?.trim();
        if (parent && parent !== machine.name.trim() && topNames.has(parent)) {
            byName.get(parent)!.guests.push(views[index]!);
            nested.add(views[index]!);
        }
    });
    return {
        hosts: views.filter((view) => view.guests.length > 0),
        others: views.filter((view) => view.guests.length === 0 && !nested.has(view)),
    };
}

/** What a machine shows on its own name line, the worst first. */
export type MachineState = "down" | "disk" | "guest_down" | "attention" | "updates";

const broken = (machine: MachineView) => machine.status === "down" || machine.disks.some((disk) => disk.problem);
const waiting = (machine: MachineView) => machine.updates.length > 0 || machine.packages > 0 || machine.attention;

/**
 * The worst of what a machine and its guests have, in a fixed order: the machine down, a disk with a problem (its own or
 * a guest's), a guest down, something that needs attention, updates or packages. A guest's own state is also on its row.
 */
export function stateOf(machine: MachineView): MachineState | undefined {
    const all = [machine, ...machine.guests];
    if (machine.status === "down") return "down";
    if (all.some((m) => m.disks.some((disk) => disk.problem))) return "disk";
    if (machine.guests.some((guest) => guest.status === "down")) return "guest_down";
    if (all.some((m) => m.attention)) return "attention";
    if (all.some((m) => m.updates.length > 0 || m.packages > 0)) return "updates";
    return undefined;
}

/** One thing a machine's tooltip tells, about it or one of its guests. */
export type Detail =
    | { kind: "down"; machine: MachineView }
    | { kind: "disk"; machine: MachineView; disk: DiskView }
    | { kind: "attention"; machine: MachineView; reason?: string }
    | { kind: "update"; machine: MachineView; update: UpdateView }
    | { kind: "packages"; machine: MachineView };

/**
 * What is wrong with a machine and its guests, in the order of `stateOf`: the machine or a guest down, each disk's problem, each reason
 * for attention, or the attention alone without one, then each update and the packages.
 */
export function detailsOf(machine: MachineView): Detail[] {
    const all = [machine, ...machine.guests];
    return [
        ...all.filter((m) => m.status === "down").map((m): Detail => ({ kind: "down", machine: m })),
        ...all.flatMap((m) => m.disks.filter((disk) => disk.problem).map((disk): Detail => ({ kind: "disk", machine: m, disk }))),
        ...all
            .filter((m) => m.attention)
            .flatMap((m): Detail[] =>
                m.reasons.length
                    ? m.reasons.map((reason) => ({ kind: "attention", machine: m, reason }))
                    : [{ kind: "attention", machine: m }],
            ),
        ...all.flatMap((m) => m.updates.map((update): Detail => ({ kind: "update", machine: m, update }))),
        ...all.filter((m) => m.packages > 0).map((m): Detail => ({ kind: "packages", machine: m })),
    ];
}

/** The level of a state: red for what is broken, yellow for what waits. */
export function levelOfState(state: MachineState | undefined): Level {
    return state === undefined ? "ok" : state === "attention" || state === "updates" ? "warning" : "critical";
}

/** What a machine and its guests need a look at: red for a machine down or a disk with a problem, yellow for what waits. */
export function flagOf(machine: MachineView): Level {
    return levelOfState(stateOf(machine));
}

/**
 * The header's counts, every guest a machine of its own: those down or with a disk problem, and those that wait for
 * updates, packages or attention without being broken.
 */
export function countsOf(machines: Machines): { problems: number; waiting: number } {
    const all = [...machines.hosts, ...machines.others].flatMap((machine) => [machine, ...machine.guests]);
    return { problems: all.filter(broken).length, waiting: all.filter((m) => !broken(m) && waiting(m)).length };
}

/** The machines in the order the card shows them, the worst first, for the line layout. */
export function worstFirst(machines: Machines): MachineView[] {
    const order: (MachineState | undefined)[] = ["down", "disk", "guest_down", "attention", "updates", undefined];
    const all = [...machines.hosts, ...machines.others].flatMap((machine) => [machine, ...machine.guests]);
    // A guest is ranked by its own state, as its host's would count it twice.
    const own = (m: MachineView) => stateOf({ ...m, guests: [] });
    return all
        .map((m, index) => ({ m, index }))
        .sort((a, b) => order.indexOf(own(a.m)) - order.indexOf(own(b.m)) || a.index - b.index)
        .map(({ m }) => m);
}

/** Each guest's share of its host's memory, by what it is given, and the share left over. Guests of unknown size are left out. */
export function memorySplit(host: MachineView): { shares: { guest: MachineView; share: number }[]; free: number } | undefined {
    if (!host.memoryBytes) return undefined;
    const shares = host.guests
        .filter((guest) => guest.memoryBytes)
        .map((guest) => ({ guest, share: Math.min(1, guest.memoryBytes! / host.memoryBytes!) }));
    if (!shares.length) return undefined;
    const given = shares.reduce((sum, s) => sum + s.share, 0);
    return { shares, free: Math.max(0, 1 - given) };
}

/** Every entity the configuration names, so the card redraws only when one of them changes. */
export function watchedOf(config: HostsOverviewCardConfig): string[] {
    return (config.machines ?? [])
        .flatMap((m) => [
            ...[
                m.status,
                m.cpu,
                m.memory,
                m.disk,
                m.swap,
                m.memory_used,
                m.memory_total,
                m.disk_used,
                m.disk_total,
                m.load,
                m.temperature,
                m.last_boot,
                m.packages,
                m.mounts,
                m.wake,
            ],
            ...(m.updates ?? []),
            ...(m.attention ?? []),
            ...(m.disks ?? []).flatMap((d) => [d.problem, d.temperature, d.self_test]),
        ])
        .filter((entity): entity is string => Boolean(entity));
}

/** The entities the configuration names that Home Assistant doesn't have, each once. */
export function missingOf(hass: HomeAssistant, config: HostsOverviewCardConfig): string[] {
    return [...new Set(watchedOf(config))].filter((entity) => !hass.states[entity]);
}
