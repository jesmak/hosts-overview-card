import type { ScrollIndicator } from "./fade";
import type { Thresholds } from "./types";

/** Replaced at build time with the version in package.json. */
declare const __CARD_VERSION__: string;

export const CARD_VERSION = __CARD_VERSION__;

/** A held card's list shows both its fading edges and a thin scrollbar. */
export const DEFAULT_SCROLL_INDICATOR: ScrollIndicator = "both";

/** The levels a metric turns yellow and red at, unless the configuration says otherwise. Temperatures are in °C. */
export const DEFAULT_THRESHOLDS: Required<Thresholds> = {
    cpu_warning: 50,
    cpu_critical: 80,
    memory_warning: 80,
    memory_critical: 90,
    disk_warning: 80,
    disk_critical: 90,
    swap_warning: 50,
    swap_critical: 80,
    temperature_warning: 60,
    temperature_critical: 75,
};
