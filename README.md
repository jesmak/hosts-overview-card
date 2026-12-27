# Hosts overview card

Home Assistant dashboard card for the machines of a home network, a host's virtual machines nested under it, with
their load, memory, disks, updates and uptime.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/hosts-overview-card/main/docs/images/overview-light.png#gh-light-mode-only" width="400" alt="A hypervisor with its CPU, disk and swap, its memory split between three virtual machines and a row for each, one of them marked as needing attention and waiting for an update, their mounts, and four disks with their temperatures, and below it a firewall, a kiosk with updates waiting and a desktop that is on">
<img src="https://raw.githubusercontent.com/jesmak/hosts-overview-card/main/docs/images/overview-dark.png#gh-dark-mode-only" width="400" alt="A hypervisor with its CPU, disk and swap, its memory split between three virtual machines and a row for each, one of them marked as needing attention and waiting for an update, their mounts, and four disks with their temperatures, and below it a firewall, a kiosk with updates waiting and a desktop that is on">
<img src="https://raw.githubusercontent.com/jesmak/hosts-overview-card/main/docs/images/problems-light.png#gh-light-mode-only" width="400" alt="The same machines on a bad day, a disk with a problem, a virtual machine off and the desktop unreachable, each marked in red and counted in the header">
<img src="https://raw.githubusercontent.com/jesmak/hosts-overview-card/main/docs/images/problems-dark.png#gh-dark-mode-only" width="400" alt="The same machines on a bad day, a disk with a problem, a virtual machine off and the desktop unreachable, each marked in red and counted in the header">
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

Every option can be set in the card's visual editor, except `rows`, `height` and `hide_scrollbar`, which are set in
YAML. In a sections view the layout tab sets the card's rows. `rows` and `height` are for where there is no layout tab,
such as a masonry view or a stack.

| Name             | Type    | Description                                                                                                                                    | Default                               |
| ---------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `layout`         | string  | `full` shows every part of every machine, `compact` a row for each machine, `line` a single row that names the machine most in need            | `full`                                |
| `title`          | string  | The card's title. A title of a space leaves it out and keeps the counts beside it                                                              | Machines, in the dashboard's language |
| `icon`           | string  | The icon before the title, or at the start of the line, such as `mdi:server-network`. An empty one (`""`) is no icon                           | `mdi:server`                          |
| `icon_color`     | boolean | Whether the icon is red while a machine has a problem and yellow while one waits                                                               | `true`                                |
| `machines`       | list    | The machines, each with the options below, in the order they are shown                                                                         |                                       |
| `thresholds`     | object  | The levels a metric turns yellow and red at, as `cpu_warning` and `cpu_critical`, for `cpu`, `memory`, `disk`, `swap` and `temperature`        | See below                             |
| `list_rows`      | number  | The machines' greatest height in rows of a sections view, 1 or more, while the card follows its content ([Sizes](#sizes)). Past it they scroll | No limit                              |
| `rows`           | number  | Holds the card at this many rows, at least 3, where there is no layout tab. Rows set in the layout tab win                                     |                                       |
| `height`         | number  | Holds the card at this many pixels, for a dashboard fitted by the pixel. `rows` wins over it                                                   |                                       |
| `hide_scrollbar` | boolean | A held card whose machines scroll shows only its fading edges, without a scrollbar                                                             | `false`                               |

The thresholds are 50 and 80 % for CPU, 80 and 90 % for memory and disk, 50 and 80 % for swap, and 60 and 75 for
temperature, in the sensors' own unit. The temperature's levels are meant for °C, so sensors in °F need their own.

### A machine's options

Every option but `name` is an entity id, unless it says otherwise, and every one but `name` can be left out.

| Name                               | Type   | Description                                                                                                                                                                                                                               |
| ---------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                             | string | The machine's name. Required                                                                                                                                                                                                              |
| `icon`                             | string | Its icon, such as `mdi:server`                                                                                                                                                                                                            |
| `parent`                           | string | The name of the machine it runs on. It is then shown as a row under that host. A host is a machine that runs on no other, so the card nests one level deep                                                                                |
| `status`                           | entity | On while the machine is up, such as a ping sensor or a virtual machine's running sensor. Off shows it as unreachable                                                                                                                      |
| `cpu`                              | entity | Its CPU use in %                                                                                                                                                                                                                          |
| `memory`                           | entity | Its memory use in %                                                                                                                                                                                                                       |
| `memory_used`, `memory_total`      | entity | Its memory used and in all. Shown beside the percentage, or worked out into one without `memory`. A host's and its machines' totals split its memory bar between them                                                                     |
| `disk`                             | entity | Its disk use in %                                                                                                                                                                                                                         |
| `disk_used`, `disk_total`          | entity | Its disk used and in all, as for memory                                                                                                                                                                                                   |
| `swap`                             | entity | Its swap use in %                                                                                                                                                                                                                         |
| `load`                             | entity | Its load average                                                                                                                                                                                                                          |
| `temperature`                      | entity | Its temperature                                                                                                                                                                                                                           |
| `last_boot`                        | entity | A timestamp of its last boot, shown as how long it has been up                                                                                                                                                                            |
| `updates`                          | list   | Update entities. Each one that is on is listed with its new version in the machine's tooltip. The first one's installed version is shown as the machine's                                                                                 |
| `packages`                         | entity | A sensor counting the packages waiting for an update                                                                                                                                                                                      |
| `packages_security_attribute`      | string | An attribute of the packages sensor counting the security updates among them                                                                                                                                                              |
| `attention`                        | list   | Binary sensors that are on while the machine needs attention, such as a reboot after a new kernel                                                                                                                                         |
| `attention_attribute`              | string | An attribute of the attention sensors saying why, a text or a list of texts. Without it, the card says the machine needs attention                                                                                                        |
| `mounts`, `mounts_attribute`       | entity | An entity, and its attribute that maps each mount point to how full it is in %, such as `{"/": 9, "/var/lib/docker": 46}`                                                                                                                 |
| `wake`                             | entity | A button that wakes the machine, such as Wake on LAN's                                                                                                                                                                                    |
| `disks`                            | list   | Its disks, each with a `name`, a `problem` binary sensor that is on while the disk has one, a `problem_attribute` that names the problems, a `temperature` and a `self_test` timestamp                                                    |
| `tap_action`                       | action | What a tap on the machine does, as a [Home Assistant action](https://www.home-assistant.io/dashboards/actions/). By default it opens the more-info of the first entity the machine has of `status`, `cpu`, `memory`, `disk` and `updates` |
| `hold_action`, `double_tap_action` | action | The same for a hold and a double tap, which do nothing by default                                                                                                                                                                         |

## What it shows

A host, a machine that other machines name as their `parent`, is a block of its own. Its name line has its uptime,
version, load and temperature, then its CPU, disk and swap as bars. When it and its machines have `memory_total`, its memory is a
line of how much is in use and how much is given to the machines, over a bar split between them by what each is
given, with what is left over at the end. Without them, memory is a bar like the others. A row for each of its
machines follows, with its CPU, memory and disk, each turning yellow or red past its thresholds, a mark for a disk problem, an
update or something that needs attention, and _off_ for a machine that is down.

Under them come each machine's mounts on a line of its own, and the disks of the host and its machines as a row of
segments, each with its temperature under it. A segment turns yellow or red with its temperature, and red when the
disk has a problem.

Every other machine is a panel of its own under the host, with the parts it has, bars for CPU, memory, disk and swap,
its mounts and disks, and a wake button when it has one and isn't up.

A machine is red when it is down or one of its disks has a problem, and yellow when something waits. The header counts
the red machines, and the machines with updates, packages or attention waiting. A machine that is down says when it was last
reached. That time comes from when its `status` entity last changed, which starts over when Home Assistant restarts.
Tapping a machine or a row opens its more-info, or does what its `tap_action` says, except on its state pill, a mark or
a disk, which show their tooltip.

When Home Assistant doesn't have some of the entities, such as ones that have been renamed, the card counts them on a
line over the machines, with their IDs behind the line's info button. The parts they would measure are left out.

A machine's state pill and each mark have a tooltip that tells what is behind them, grouped by machine, such as the
machine or a virtual machine down, each disk's problems, why the machine needs attention as its `attention_attribute`
says, each update with its new version and the waiting packages. A disk's tooltip has its name, its temperature, its
problems and its last self-test, and a segment of the memory bar names its machine and how much it is given. A mouse
shows every tooltip on hover. On a touch screen a tap shows those of the pill, the marks and the disks.

### The compact layout

<p>
<img src="https://raw.githubusercontent.com/jesmak/hosts-overview-card/main/docs/images/compact-light.png#gh-light-mode-only" width="410" alt="The same bad day as rows, the hypervisor in a red panel with a disk mark and an update mark, its three virtual machines on a line under it, Docker not answering for 40 minutes, then the firewall, the kiosk and the desktop in a panel of their own">
<img src="https://raw.githubusercontent.com/jesmak/hosts-overview-card/main/docs/images/compact-dark.png#gh-dark-mode-only" width="410" alt="The same bad day as rows, the hypervisor in a red panel with a disk mark and an update mark, its three virtual machines on a line under it, Docker not answering for 40 minutes, then the firewall, the kiosk and the desktop in a panel of their own">
</p>

With `layout: compact` each machine is a row with its icon, its name, marks for a disk problem, attention and updates,
and its CPU, memory and disk as numbers. A host and its virtual machines share a panel, the machines on a line under
the host, and the other machines share one more. A machine that is down says how long it hasn't answered in place of
its numbers, and one with no numbers to show says it is on. Each mark has its tooltip, as on the full card. There are
no bars, mounts or disks.

### The line

<p>
<img src="https://raw.githubusercontent.com/jesmak/hosts-overview-card/main/docs/images/line-light.png#gh-light-mode-only" width="410" alt="A single row saying that Docker isn't answering, with three problems and one machine waiting counted at its right">
<img src="https://raw.githubusercontent.com/jesmak/hosts-overview-card/main/docs/images/line-dark.png#gh-dark-mode-only" width="410" alt="A single row saying that Docker isn't answering, with three problems and one machine waiting counted at its right">
</p>

With `layout: line` the card is a single row. It names the machine most in need and what is wrong with it, a machine
down first, then a disk problem, attention and updates, or says that every machine is fine. The problems, the machines
waiting and the count of machines follow at its right while they fit. Entities Home Assistant doesn't have are an icon
there, with their IDs in its tooltip. It opens nothing.

## Sizes

Every layout starts a whole section wide, which is also the widest it can be set. The full card stays so, the compact
one can be narrowed to three quarters of a section and the line to half of one. Under 360 pixels the full card leaves out the amounts beside the percentages. Under 300 pixels the compact card leaves out the
disk column and shows only each machine's worst mark, with every reason in its tooltip. Every line of text is a single
line. A name or a line that doesn't fit is cut short with an ellipsis, and a mouse over it shows all of it in a tooltip.

On automatic rows in a sections view the card follows its content and takes whole rows, so the cards under it stay on
the rows. In the full card the room left over first widens the gaps between each panel's parts, then the gaps between
the bars, then the gaps between the parts a little more, and the rest goes above and below each panel's content. When
narrowing the gaps between the bars by a few pixels saves a whole row, the card takes one row less instead. In the
compact card the room is shared between the rows. With `list_rows` the machines grow no taller than
that many rows and scroll under the header past it. Held to rows, in the layout tab or with `rows`,
or to a `height` in pixels, the header stays in view and the machines scroll under it. When the full card is only a few
pixels short of fitting, it narrows the gaps between the bars and the panels' parts instead of scrolling. The card never
gets lower than three rows. The line is always one row.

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
| `src/actions.ts`             | Telling a tap, a hold and a double tap apart                                      |
| `src/glyph.ts`               | Centring an icon by what is drawn in it                                           |
| `src/look.ts`                | The header, the scrollbar and the line, shared with the author's other cards      |
| `src/list-size.ts`           | The card's rows and height, shared with the author's other cards                  |
| `src/fade.ts`                | The fading edges of what scrolls, shared with the author's other cards            |
| `src/localize/languages/`    | The card's texts, one JSON file per language                                      |
| `docs/screenshots.json`      | The made-up data the README's screenshots are taken from                          |
| `tests/`                     | Tests, run with vitest                                                            |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/hosts-overview-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/hosts-overview-card?style=for-the-badge
[releases]: https://github.com/jesmak/hosts-overview-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/hosts-overview-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=hosts-overview-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/hosts-overview-card.svg?style=for-the-badge
