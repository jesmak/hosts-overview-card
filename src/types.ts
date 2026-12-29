import type { ActionConfig } from "./hass";
import type { SizeConfig } from "./list-size";

/** What a tap, a hold and a double tap do. A tap opens more-info by default, the others do nothing. */
export interface ActionsConfig {
    tap_action?: ActionConfig;
    hold_action?: ActionConfig;
    double_tap_action?: ActionConfig;
}

/** A disk of a machine, by the entities that tell its health. */
export interface DiskConfig {
    name?: string;
    /** A binary sensor that is on while the disk has a problem. */
    problem?: string;
    /** An attribute of the problem sensor naming the problems, a text or a list of texts. */
    problem_attribute?: string;
    temperature?: string;
    /** A timestamp sensor of the disk's last self-test. */
    self_test?: string;
}

/** A machine, each of its parts named by the entity that measures it. Every part is optional but the name. */
export interface MachineConfig extends ActionsConfig {
    name: string;
    icon?: string;
    /** The name of the machine this one runs on, such as a virtual machine's host. */
    parent?: string;
    /** On while the machine is up, such as a ping sensor or a virtual machine's running sensor. */
    status?: string;
    /** Percentages. */
    cpu?: string;
    memory?: string;
    disk?: string;
    swap?: string;
    /** The used and total amounts beside a percentage, in the sensors' own unit. Without a percentage, it is worked out from them. */
    memory_used?: string;
    memory_total?: string;
    disk_used?: string;
    disk_total?: string;
    /** The load average. */
    load?: string;
    temperature?: string;
    /** A timestamp sensor of the last boot, shown as the time the machine has been up. */
    last_boot?: string;
    /** Update entities. The first one's installed version is the machine's version. */
    updates?: string[];
    /** A sensor counting the packages waiting for an update. */
    packages?: string;
    /** An attribute of the packages sensor counting the security updates among them. */
    packages_security_attribute?: string;
    /** Binary sensors that are on while the machine needs attention, such as a reboot. */
    attention?: string[];
    /** An attribute of the attention sensors saying why, a text or a list of texts. */
    attention_attribute?: string;
    /** An entity with an attribute that maps each mount point to how full it is, in percent. */
    mounts?: string;
    mounts_attribute?: string;
    /** A button that wakes the machine, such as Wake on LAN's. */
    wake?: string;
    disks?: DiskConfig[];
}

export type Metric = "cpu" | "memory" | "disk" | "swap" | "temperature";

export const METRICS: Metric[] = ["cpu", "memory", "disk", "swap", "temperature"];

/** A metric's warning and critical levels, as `cpu_warning` and `cpu_critical`. */
export type Thresholds = Partial<Record<`${Metric}_${"warning" | "critical"}`, number>>;

/** `full` shows every part of every machine, `compact` a row for each, `line` one row for them all. */
export const LAYOUTS = ["full", "compact", "line"] as const;
export type Layout = (typeof LAYOUTS)[number];

export interface HostsOverviewCardConfig extends SizeConfig {
    type: string;
    layout?: Layout;
    title?: string;
    /** The icon before the title and at the line's start, `DEFAULT_ICON` when left out. An empty one is no icon. */
    icon?: string;
    /** Whether the icon takes the colour of the card's state. Left out, it does. */
    icon_color?: boolean;
    /** A held card's list shows only its fading edges, without a scrollbar. */
    hide_scrollbar?: boolean;
    machines?: MachineConfig[];
    thresholds?: Thresholds;
}

/** The texts YAML reads as numbers when they look like one, such as a name of 2026. */
const TEXTS = ["title", "name", "parent"];

/** An option, a machine or a disk without its keys left empty, which YAML reads as null, and with its texts as texts. */
function given<T>(item: T): T {
    if (!item || typeof item !== "object" || Array.isArray(item)) return item;
    const kept = Object.entries(item).filter(([, value]) => value !== null);
    return Object.fromEntries(
        kept.map(([key, value]) => [key, TEXTS.includes(key) && typeof value === "number" ? String(value) : value]),
    ) as T;
}

/** The configuration as it is meant, whatever YAML made of it. What isn't a list or an object is left for the card to refuse. */
export function asMeant(config: HostsOverviewCardConfig): HostsOverviewCardConfig {
    const each = <T>(items: T[] | undefined, read: (item: T) => T) => (Array.isArray(items) ? items.map(read) : items);
    const top = given(config);
    if (!top?.machines) return top;
    const machine = (item: MachineConfig) => {
        const read = given(item);
        return read?.disks ? { ...read, disks: each(read.disks, given) } : read;
    };
    return { ...top, machines: each(top.machines, machine) };
}
