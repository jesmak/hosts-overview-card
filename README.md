# Hosts overview card

Home Assistant dashboard card for the machines of a home network, a host's virtual machines nested under it, with
their load, memory, disks, updates and uptime.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/hosts-overview-card/main/docs/images/overview-light.png#gh-light-mode-only" width="400" alt="A hypervisor with its CPU, disk and swap, its memory split between three virtual machines and a row for each, their mounts, a kernel waiting for a reboot, updates and four disks with their temperatures, and below it a firewall, a kiosk and a desktop with a wake button">
<img src="https://raw.githubusercontent.com/jesmak/hosts-overview-card/main/docs/images/overview-dark.png#gh-dark-mode-only" width="400" alt="A hypervisor with its CPU, disk and swap, its memory split between three virtual machines and a row for each, their mounts, a kernel waiting for a reboot, updates and four disks with their temperatures, and below it a firewall, a kiosk and a desktop with a wake button">
<img src="https://raw.githubusercontent.com/jesmak/hosts-overview-card/main/docs/images/problems-light.png#gh-light-mode-only" width="400" alt="The same machines on a bad day, a disk with reallocated sectors, a virtual machine off and the desktop unreachable, each marked in red and counted in the header">
<img src="https://raw.githubusercontent.com/jesmak/hosts-overview-card/main/docs/images/problems-dark.png#gh-dark-mode-only" width="400" alt="The same machines on a bad day, a disk with reallocated sectors, a virtual machine off and the desktop unreachable, each marked in red and counted in the header">
</p>

## What is it?

A card for the machines you look after at home, such as a hypervisor and the virtual machines on it, a firewall, a NAS,
a kiosk and a desktop. It answers whether they are all up, what is running out of room and what waits for an update, in one
place.

A host with virtual machines shows its own CPU, disk and swap, its memory split between the machines by what each is
given, a row for each machine with its CPU, memory and disk, and every disk of the host and its machines with its
temperature. Machines that run on no host get a small tile each. Problems are red, a machine down or a disk with a
problem, and what waits is yellow, updates, packages and anything that needs attention, such as a reboot.

It isn't tied to one integration. Each part of a machine is an entity you name, from whatever measures it, such as
Proxmox VE, System Monitor, Glances, OPNsense, a ping sensor, an update entity or a template sensor of your own.

## Installation

### With the Marketplace

1. Open Settings › Marketplace, choose Add from link and paste `https://github.com/jesmak/hosts-overview-card`
2. Open Hosts overview card in the Marketplace and choose Install
3. Refresh your browser

### Manual

1. Take `dist/hosts-overview-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/hosts-overview-card.js` and type JavaScript
4. Refresh your browser

## Options

Every option can be set in the card's visual editor, except `height_mode`, `height` and `max_height`, which are set in
YAML. In a sections view the layout tab sets the card's height. They are for where there is no layout tab, such as a
masonry view or a stack.

| Name               | Type   | Description                                                                                                                             | Default                               |
| ------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `title`            | string | The card's title. An empty title leaves the header out                                                                                  | Machines, in the dashboard's language |
| `machines`         | list   | The machines, each with the options below, in the order they are shown                                                                  |                                       |
| `thresholds`       | object | The levels a metric turns yellow and red at, as `cpu_warning` and `cpu_critical`, for `cpu`, `memory`, `disk`, `swap` and `temperature` | See below                             |
| `row_step`         | string | How the card rounds its height on automatic rows in a sections view, to `full` rows or `half` rows                                      | `full`                                |
| `scroll_indicator` | string | How a list that scrolls shows there is more, `both` a fading edge and a thin scrollbar, `fade` or `scrollbar`                           | `both`                                |
| `height_mode`      | string | `auto` fits the content, `fixed` holds the card at `height`, `max` lets it grow up to `max_height`                                      | `auto`                                |
| `height`           | number | The card's height in pixels with `height_mode: fixed`                                                                                   |                                       |
| `max_height`       | number | The card's greatest height in pixels with `height_mode: max`                                                                            |                                       |

The thresholds are 50 and 80 % for CPU, 80 and 90 % for memory and disk, 50 and 80 % for swap, and 60 and 75 for
temperature, in the sensors' own unit.

### A machine's options

Every option but `name` is an entity id, unless it says otherwise, and every one but `name` can be left out.

| Name                          | Type   | Description                                                                                                                                                                            |
| ----------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                        | string | The machine's name. Required                                                                                                                                                           |
| `icon`                        | string | Its icon, such as `mdi:server`                                                                                                                                                         |
| `parent`                      | string | The name of the machine it runs on. It is then shown as a row under that host. A host is a machine that runs on no other, so the card nests one level deep                             |
| `status`                      | entity | On while the machine is up, such as a ping sensor or a virtual machine's running sensor. Off shows it as unreachable                                                                   |
| `cpu`                         | entity | Its CPU use in %                                                                                                                                                                       |
| `memory`                      | entity | Its memory use in %                                                                                                                                                                    |
| `memory_used`, `memory_total` | entity | Its memory used and in all. Shown beside the percentage, or worked out into one without `memory`. A host's and its machines' totals split its memory bar between them                  |
| `disk`                        | entity | Its disk use in %                                                                                                                                                                      |
| `disk_used`, `disk_total`     | entity | Its disk used and in all, as for memory                                                                                                                                                |
| `swap`                        | entity | Its swap use in %                                                                                                                                                                      |
| `load`                        | entity | Its load average                                                                                                                                                                       |
| `temperature`                 | entity | Its temperature                                                                                                                                                                        |
| `last_boot`                   | entity | A timestamp of its last boot, shown as how long it has been up                                                                                                                         |
| `updates`                     | list   | Update entities. Each one that is on gets a chip with its new version. The first one's installed version is shown as the machine's                                                     |
| `packages`                    | entity | A sensor counting the packages waiting for an update                                                                                                                                   |
| `packages_security_attribute` | string | An attribute of the packages sensor counting the security updates among them                                                                                                           |
| `attention`                   | list   | Binary sensors that are on while the machine needs attention, such as a reboot after a new kernel                                                                                      |
| `attention_attribute`         | string | An attribute of the attention sensors saying why, a text or a list of texts. Without it, the card says the machine needs attention                                                     |
| `mounts`, `mounts_attribute`  | entity | An entity, and its attribute that maps each mount point to how full it is in %, such as `{"/": 9, "/var/lib/docker": 46}`                                                              |
| `wake`                        | entity | A button that wakes the machine, such as Wake on LAN's                                                                                                                                 |
| `disks`                       | list   | Its disks, each with a `name`, a `problem` binary sensor that is on while the disk has one, a `problem_attribute` that names the problems, a `temperature` and a `self_test` timestamp |

## What it shows

A host, a machine that other machines name as their `parent`, is a block of its own. Its name line has its uptime,
version, load and temperature, then its CPU, disk and swap as bars. When it and its machines have `memory_total`, its memory is a
line of how much is in use and how much is given to the machines, over a bar split between them by what each is
given, with what is left over at the end. Without them, memory is a bar like the others. A row for each of its
machines follows, with CPU, memory and disk coloured by the thresholds, a mark for an update or something that needs
attention, and _off_ for a machine that is down.

Under them come each machine's mounts, the reasons the machines need attention, a chip for each update and the waiting
packages, and the disks of the host and its machines as chips with their temperatures. A disk with a problem is red,
and its problems are written out below.

Every other machine is a tile with the parts it has, bars for CPU, memory, disk and swap, its mounts, updates and
disks, and a wake button when it has one.

A machine is red when it is down or one of its disks has a problem, and yellow when something waits. The header counts
the red machines, and the machines with updates or packages waiting. Tapping a machine, a row or a disk opens its more-info, and a chip its update entity.

## Sizes

The card takes a whole section. Under 360 pixels it leaves out the amounts beside the percentages and the wake button's
word. The tiles go side by side while each has 190 pixels, and wrap under each other when they don't. Each tile goes under
the column that ends first, so a short tile doesn't leave a gap under it. Long names are
cut short with an ellipsis, and the lines under them wrap.

Held to a height, by `height_mode` or by rows in a sections view, the header stays in view and the machines scroll
below it. Texts then keep to one line each, cut short with an ellipsis, with the whole text as a tooltip. The card never
gets lower than the header and the first lines of a machine, which is three rows in a sections view.

On automatic rows in a sections view the card takes whole rows, so the cards under it stay on the rows, or with
`row_step: half` half rows. With `max_height`, it grows the same way up to that height rounded down to its rows.

## Examples

### A Proxmox VE host with two virtual machines and a router

With the [Proxmox VE Custom](https://github.com/dougiteixeira/proxmoxve) integration's entities, and the entity ids of
your own node and machines in place of these.

```yaml
type: custom:hosts-overview-card
title: Server room
machines:
  - name: Proxmox
    icon: mdi:server
    status: binary_sensor.pve_node_status
    cpu: sensor.pve_node_cpu_used
    memory: sensor.pve_node_memory_used_perc
    memory_used: sensor.pve_node_memory_used
    memory_total: sensor.pve_node_memory_total
    disk: sensor.pve_node_disk_used_percentage
    swap: sensor.pve_node_swap_used_percentage
    load: sensor.pve_node_load_average_1_min
    last_boot: sensor.pve_node_last_boot
    disks:
      - name: SSD 1 TB
        problem: binary_sensor.pve_disk_ssd_health
        temperature: sensor.pve_disk_ssd_temperature
  - name: Home Assistant
    parent: Proxmox
    icon: mdi:home-assistant
    status: binary_sensor.pve_qemu_haos_101_status
    cpu: sensor.pve_qemu_haos_101_cpu_used
    memory: sensor.pve_qemu_haos_101_memory_used_perc
    memory_total: sensor.pve_qemu_haos_101_memory_total
    disk: sensor.pve_qemu_haos_101_disk_used_percentage
    updates:
      - update.home_assistant_core_update
      - update.home_assistant_operating_system_update
  - name: Media
    parent: Proxmox
    icon: mdi:television-play
    status: binary_sensor.pve_qemu_media_102_status
    cpu: sensor.pve_qemu_media_102_cpu_used
    memory: sensor.pve_qemu_media_102_memory_used_perc
    memory_total: sensor.pve_qemu_media_102_memory_total
  - name: Router
    icon: mdi:router-network
    status: binary_sensor.router_ping
```

### A desktop to wake

A ping sensor tells whether it is up, and a Wake on LAN button wakes it.

```yaml
type: custom:hosts-overview-card
title: ""
machines:
  - name: Desktop
    icon: mdi:desktop-tower
    status: binary_sensor.desktop_ping
    wake: button.wake_desktop
```

### Memory that counts the cache

Some integrations count a machine's file cache as memory in use, so a busy machine shows 95 % all the time. Raise its
levels rather than learn to ignore red.

```yaml
thresholds:
  memory_warning: 95
  memory_critical: 98
```

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code. English
and Finnish are there. To add a language, copy `en.json`, translate its texts and open a pull request. A file may name
a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the language alone (`pt.json`), and
then to English.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/hosts-overview-card.js`, which is
the file the Marketplace installs and is committed to the repository.

| Path                         | What it contains                                                                  |
| ---------------------------- | --------------------------------------------------------------------------------- |
| `src/hosts-overview-card.ts` | The card itself                                                                   |
| `src/editor.ts`              | The visual editor                                                                 |
| `src/hosts.ts`               | Reading the machines from their entities, nesting them and splitting a host's RAM |
| `src/height.ts`              | The height mode, shared with the author's other cards                             |
| `src/rows.ts`                | Rounding to the rows of a sections view, shared with the author's other cards     |
| `src/fade.ts`                | The fading edges of what scrolls, shared with the author's other cards            |
| `src/localize/languages/`    | The card's texts, one JSON file per language                                      |
| `docs/screenshots.json`      | The made-up data the README's screenshots are taken from                          |
| `tests/`                     | Tests, run with vitest                                                            |

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

[![coffee](https://www.buymeacoffee.com/assets/img/custom_images/black_img.png)](https://www.buymeacoffee.com/jesmak)

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/hosts-overview-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/hosts-overview-card?style=for-the-badge
[releases]: https://github.com/jesmak/hosts-overview-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/hosts-overview-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=hosts-overview-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/hosts-overview-card.svg?style=for-the-badge
