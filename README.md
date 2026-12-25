<div align="center">

# 📅 Calendoc

**Your Swagger UI, but it checks the calendar first.**

A Spring Boot starter that gives your API docs a theme for every season and special day,
a shorter road to your endpoints, and a few well-behaved animations.

[![Maven Central](https://img.shields.io/maven-central/v/io.github.unnecessarylabs/calendoc-spring-boot-starter?label=Maven%20Central)](https://central.sonatype.com/artifact/io.github.unnecessarylabs/calendoc-spring-boot-starter)
[![CI](https://github.com/UnnecessaryLabs/calendoc/actions/workflows/ci.yml/badge.svg)](https://github.com/UnnecessaryLabs/calendoc/actions/workflows/ci.yml)
[![Swagger UI compatibility](https://github.com/UnnecessaryLabs/calendoc/actions/workflows/ui-compat.yml/badge.svg)](https://github.com/UnnecessaryLabs/calendoc/actions/workflows/ui-compat.yml)
[![Java 17+](https://rozet.dev/b/java/17%2B?i=openjdk&c=e76f00,1f2937&lang=en)](#compatibility)
[![Spring Boot 3.x](https://rozet.dev/b/spring_boot/3.x?i=spring&c=6db33f,1f2937&lang=en)](#compatibility)
[![Apache 2.0](https://rozet.dev/b/license/apache_2.0?c=2674a4,1f2937&lang=en)](LICENSE)

[![100% unnecessary](https://rozet.dev/b/100%25/unnecessary?c=ef476f,2b2d6e&lang=en)](https://github.com/UnnecessaryLabs)
[![Çay ile derlendi](https://rozet.dev/badges/cay-ile-derlendi.svg)](https://rozet.dev)
[![İzmir'de üretilmiştir](https://rozet.dev/badges/izmirde-uretilmistir.svg)](https://rozet.dev)
[![Hol up!!!](https://rozet.dev/badges/hol-up.svg)](#animations)

**[▶ Live demo](https://unnecessarylabs.github.io/calendoc/demo/)**: time-travel to any date and watch the docs change.

<sub>An <a href="https://github.com/UnnecessaryLabs">Unnecessary Labs</a> project: things nobody asked for, built with care.</sub>

<img src="docs/screenshots/calendoc-christmas.gif" alt="Calendoc in December: snow falls and a sleigh flies across the page" width="800">

</div>

---

## Why?

![Cal the calendar says no to the same old API docs and yes to Calendoc](docs/meme-drake.png)

Swagger UI is great. It is also the same grey page you have scrolled through four hundred times,
starting with a wall of description, then a servers bar, *then* (eventually) your endpoints.

| Before | After |
|---|---|
| A long info block you scroll past every single time | A compact intro: title, one paragraph, *Read the full description* when you want more |
| A servers bar nobody touches | Gone. *Authorize* moved to a lock button in the header |
| Hunting for an endpoint with your scroll wheel | `Ctrl/⌘ K` search, collapsed controller cards with their method mix, and a sticky tag bar |
| Same look on 31 December as on 3 March | A theme for every season and special day, picked automatically |
| Bookmarks to `/swagger-ui.html` | Still work. They just look better now |

---

## Contents

- [Quick start](#quick-start)
- [A tour](#a-tour)
- [Themes](#themes)
  - [National days](#national-days)
- [Animations](#animations)
- [Configuration reference](#configuration-reference)
- [Recipes](#recipes)
- [Your own themes](#your-own-themes)
- [Compatibility](#compatibility)
- [Accessibility, performance and privacy](#accessibility-performance-and-privacy)
- [FAQ](#faq)
- [Contributing](#contributing)

---

## Quick start

**1. Add the dependency**

<details open>
<summary>Maven</summary>

```xml
<dependency>
    <groupId>io.github.unnecessarylabs</groupId>
    <artifactId>calendoc-spring-boot-starter</artifactId>
    <version>0.2.0</version>
</dependency>
```
</details>

<details>
<summary>Gradle (Kotlin DSL)</summary>

```kotlin
implementation("io.github.unnecessarylabs:calendoc-spring-boot-starter:0.2.0")
```
</details>

<details>
<summary>Gradle (Groovy DSL)</summary>

```groovy
implementation 'io.github.unnecessarylabs:calendoc-spring-boot-starter:0.2.0'
```
</details>

<details>
<summary><b>No springdoc in your project yet?</b> Add it too.</summary>

Calendoc reads the OpenAPI document that [springdoc-openapi](https://springdoc.org) generates. Most
Swagger projects already have it. If yours doesn't:

```xml
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
    <version>2.9.0</version>
</dependency>
```
</details>

<details>
<summary><b>Coming from <code>io.github.ozkan-gunduz</code> (0.1.x)?</b> Change the groupId.</summary>

Calendoc moved to `io.github.unnecessarylabs` in 0.2.0. Replace the old dependency, don't keep both.
See the [changelog](CHANGELOG.md) for the details.
</details>

**2. Start your app.** No configuration needed.

**3. Open [`/calendoc`](http://localhost:8080/calendoc)**, or your old
[`/swagger-ui.html`](http://localhost:8080/swagger-ui.html): Calendoc takes over Swagger UI's usual
URLs too, so every bookmark and wiki link keeps working. Go get a coffee, you earned it.

<details>
<summary><b>Using Spring Security?</b> One rule.</summary>

Everything Calendoc serves lives under `calendoc.path`. Keep springdoc's endpoints open too:

```java
http.authorizeHttpRequests(a -> a
        .requestMatchers("/calendoc/**", "/v3/api-docs/**", "/swagger-ui.html", "/swagger-ui/**").permitAll()
        .anyRequest().authenticated());
```

The `/swagger-ui.html` takeover is a servlet filter that runs right after Spring Security, so your
existing rules for that URL still apply.
</details>

<details>
<summary><b>Already using springdoc or a specific Swagger UI version?</b> Keep it.</summary>

Calendoc doesn't bring springdoc at all, so whatever version your app declares is the only one on
the classpath. CI starts a sample app on several Spring Boot and springdoc versions to keep it that way.
(0.1.0 did bring springdoc 2.9.0, which could clash with an app's own springdoc. Use 0.1.1 or later.)

No springdoc and no `calendoc.api-docs-path`? Calendoc logs a warning at startup instead of
showing an empty page without explanation.

For Swagger UI:

- If your app already has `org.webjars:swagger-ui` (for example through
  `springdoc-openapi-starter-webmvc-ui`), Calendoc uses **yours**, whatever the version.
- If not, it uses the copy bundled in its own jar.

The startup log tells you which one it picked:

```
Calendoc is available at /calendoc
Calendoc serves Swagger UI from the application webjar 5.17.14
Calendoc takes over [/swagger-ui.html, /swagger-ui, /swagger-ui/, /swagger-ui/index.html] (forward; add ?classic for the original Swagger UI)
```
</details>

---

## A tour

### A short road to your endpoints

The intro shows your API's title, version and the first paragraph of its description. *Read the
full description* opens the rest: lists, tables, code and quotes from your OpenAPI `info.description`
are all rendered. Contact, license and terms sit right next to it.

Right below: the endpoint search, then one card per controller. Cards start **collapsed** and show
the method mix at a glance.

<img src="docs/screenshots/feature-description.jpg" alt="The full description opened in the intro card" width="800">

### Search that gets you there

`Ctrl K` (`⌘ K` on a Mac) or `/` opens the search from anywhere. It matches method, path, summary,
operationId and tag; arrow keys move, `Enter` opens the group, expands the endpoint and scrolls to it.

<img src="docs/screenshots/feature-search.jpg" alt="Endpoint search palette with results for 'order'" width="800">

### Controllers as cards

Each controller (OpenAPI tag) is a card: its initial, name, description and a chip per HTTP method.
The coloured strip on top is the same method mix as a bar.

<img src="docs/screenshots/feature-groups.jpg" alt="The orders controller opened, the others collapsed" width="800">

### A tag bar that follows you

Scroll past the search and a bar with every controller sticks under the header, highlighting the one
you are reading. The header's search button shows up at the same moment.

<img src="docs/screenshots/feature-tagbar.jpg" alt="Sticky tag bar with orders highlighted" width="800">

### The header

From left to right: the theme's logo and your title, your team links (Teams, Slack, e-mail, repository,
wiki, anything), *Authorize* (opens Swagger UI's own dialog, shown only if your API has security
schemes), the theme picker, and the animation switch.

### On a phone

<img src="docs/screenshots/feature-mobile.jpg" alt="Calendoc on a phone on 29 Ekim" width="300">

---

## Themes

![Cal the calendar raises a hand: hol' up, my API docs just started snowing?](docs/meme-holup.png)

**How a theme is picked**

1. The **season** comes from today's date. Down under? `hemisphere: south` mirrors the seasons.
2. If a **special day** matches, it goes on top: its colours, its logo and its effects.
   A special day that lists `season` among its effects keeps the season's effects too
   (Christmas is `[season, santa]`: snow in Istanbul, the surfer in Sydney, the sleigh in both).
3. If two special days match, the higher priority wins, then the shorter one.

Global days are always on. National days are switched on with `calendoc.countries`, using country
codes, regions, or both (see [National days](#national-days)).

### Gallery

| | |
|:---:|:---:|
| **Winter** · Dec – Feb · snow<br><img src="docs/screenshots/winter.jpg" width="420"> | **Spring** · Mar – May · petals<br><img src="docs/screenshots/spring.jpg" width="420"> |
| **Summer** · Jun – Aug · surfer in the header, beach things floating up<br><img src="docs/screenshots/summer.jpg" width="420"> | **Autumn** · Sep – Nov · leaves<br><img src="docs/screenshots/autumn.jpg" width="420"> |
| **Christmas** · Dec 15 – 26 · season + sleigh<br><img src="docs/screenshots/christmas.jpg" width="420"> | **New Year** · Dec 31 – Jan 1 · season + fireworks<br><img src="docs/screenshots/new-year.jpg" width="420"> |
| **Valentine's Day** · Feb 13 – 14 · hearts<br><img src="docs/screenshots/valentines-day.jpg" width="420"> | **International Women's Day** · Mar 8 · petals<br><img src="docs/screenshots/womens-day.jpg" width="420"> |

### National days

23 countries, 33 days, one setting. Mix ISO country codes and regions as you like:

```yaml
calendoc:
  countries: [TR, EUROPE]        # Türkiye plus 17 European countries
# countries: [AMERICAS]          # US, Canada, Mexico, Brazil, Argentina
# countries: [ALL]               # everything Calendoc knows
```

| Region | Countries |
|---|---|
| `EUROPE` | AT, BE, CH, DE, DK, ES, FI, FR, GB, GR, IE, IT, NL, NO, PL, PT, SE |
| `NORTH_AMERICA` | CA, MX, US |
| `SOUTH_AMERICA` | AR, BR |
| `LATIN_AMERICA` | AR, BR, MX |
| `AMERICAS` | AR, BR, CA, MX, US |
| `ALL` | every country above, plus any in your own themes |

Türkiye (`TR`) isn't in a region: add it by its code. Only Norway? Write `"NO"` in quotes, because YAML
reads a bare `NO` as `false`. Region names are case-insensitive, and
`north-america` works as well as `NORTH_AMERICA`.

Every national day gets its flag's colours, a badge inspired by the flag, and a garland of pennants
in those colours. Days of remembrance stay quiet: Finland's Independence Day keeps the season's snow
and nothing more, and 10 Kasım has no animation at all.

<img src="docs/national-days.png" alt="All national-day badges with their dates and theme ids" width="800">

#### Türkiye (`countries: [TR]`)

| | |
|:---:|:---:|
| **23 Nisan Ulusal Egemenlik ve Çocuk Bayramı** · pennant garland + balloons<br><img src="docs/screenshots/tr-childrens-day.jpg" width="420"> | **19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı** · pennant garland + confetti<br><img src="docs/screenshots/tr-youth-day.jpg" width="420"> |
| **30 Ağustos Zafer Bayramı** · pennant garland + fireworks<br><img src="docs/screenshots/tr-victory-day.jpg" width="420"> | **29 Ekim Cumhuriyet Bayramı** · Oct 28 – 29 · pennant garland + fireworks<br><img src="docs/screenshots/tr-republic-day.jpg" width="420"> |
| **10 Kasım Atatürk'ü Anma Günü** · a dark, quiet theme with no animations<br><img src="docs/screenshots/tr-ataturk-commemoration.jpg" width="420"> | |

On 10 Kasım, the day Mustafa Kemal Atatürk is commemorated, Calendoc shows a dark, quiet theme and
no animations, out of respect for his memory. It takes precedence over every other built-in theme.

#### United States (`countries: [US]`)

| | |
|:---:|:---:|
| **Independence Day** · Jul 3 – 4 · pennant garland + fireworks<br><img src="docs/screenshots/us-independence-day.jpg" width="420"> | **Thanksgiving** · 4th Thursday of November ± 1 day · leaves<br><img src="docs/screenshots/us-thanksgiving.jpg" width="420"> |
| **Halloween** · Oct 30 – 31 · leaves<br><img src="docs/screenshots/us-halloween.jpg" width="420"> | |

#### Europe and the Americas, a few of them

| | |
|:---:|:---:|
| **Fête nationale** · FR · Jul 14<br><img src="docs/screenshots/fr-bastille-day.jpg" width="420"> | **Tag der Deutschen Einheit** · DE · Oct 3<br><img src="docs/screenshots/de-unity-day.jpg" width="420"> |
| **Koningsdag** · NL · Apr 27 (26 if Sunday)<br><img src="docs/screenshots/nl-kings-day.jpg" width="420"> | **Canada Day** · CA · Jul 1<br><img src="docs/screenshots/ca-canada-day.jpg" width="420"> |
| **Día de Muertos** · MX · Nov 1 – 2<br><img src="docs/screenshots/mx-day-of-the-dead.jpg" width="420"> | **Dia da Independência** · BR · Sep 7<br><img src="docs/screenshots/br-independence-day.jpg" width="420"> |

Want your country's days in the box? [Pull requests are very welcome](#contributing).

### Theme ids (seasons, global days, Türkiye, US)

| Id | Kind | When | Country | Effects |
|---|---|---|---|---|
| `winter` | season | Dec 1 – Feb 29 | | `snow` |
| `spring` | season | Mar 1 – May 31 | | `petals` |
| `summer` | season | Jun 1 – Aug 31 | | `surfer`, `beach` |
| `autumn` | season | Sep 1 – Nov 30 | | `leaves` |
| `christmas` | special day | Dec 15 – 26 | | `season`, `santa` |
| `new-year` | special day | Dec 31 – Jan 1 | | `season`, `fireworks` |
| `valentines-day` | special day | Feb 13 – 14 | | `hearts` |
| `womens-day` | special day | Mar 8 | | `petals` |
| `tr-childrens-day` | special day | Apr 23 | TR | `bunting-tr`, `balloons` |
| `tr-youth-day` | special day | May 19 | TR | `bunting-tr`, `confetti` |
| `tr-victory-day` | special day | Aug 30 | TR | `bunting-tr`, `fireworks` |
| `tr-republic-day` | special day | Oct 28 – 29 | TR | `bunting-tr`, `fireworks` |
| `tr-ataturk-commemoration` | special day | Nov 10 | TR | none |
| `us-independence-day` | special day | Jul 3 – 4 | US | `bunting`, `fireworks` |
| `us-thanksgiving` | special day | 4th Thu of Nov ± 1 | US | `leaves` |
| `us-halloween` | special day | Oct 30 – 31 | US | `leaves` |

Season dates are for the northern hemisphere; `hemisphere: south` shifts them by six months.
The ids of every other national day are on the [badge sheet](docs/national-days.png).

---

## Animations

<img src="docs/screenshots/feature-header-mode.jpg" alt="Header-only mode: the sleigh flies inside the header bar" width="800">

| Mode | What happens |
|---|---|
| `full` (default) | Effects across the whole page. Waves and the surfer always stay in the header. |
| `header` | Effects only inside the header bar. Tasteful. Architect-approved. |
| `off` | No animations. Colours and logos still follow the calendar. |

- Visitors can switch modes from the header (*Full / Header / Off*); their choice is remembered in their browser.
  Turn the switch off with `animation-switcher: false`.
- Anyone whose operating system asks for **reduced motion** sees no animation at all.
- Animations pause when the tab is in the background.

**Effects you can use in your own themes:** `snow` `petals` `leaves` `beach` `surfer` `santa`
`fireworks` `confetti` `hearts` `balloons` `bunting` `bunting-tr`, plus `season` to keep the season's.
Every effect and logo is an original drawing made for Calendoc.

---

## Configuration reference

Everything is optional. All properties live under `calendoc.*`.

| Property | Default | What it does |
|---|---|---|
| `enabled` | `true` | Turns Calendoc on or off |
| `path` | `/calendoc` | Where the page is served |
| `title` | `spring.application.name` | Page title |
| `theme` | `auto` | `auto` picks by date; a theme id pins it (`summer`, `tr-republic-day`, …) |
| `hemisphere` | `north` | `south` mirrors the seasons |
| `time-zone` | JVM zone | Decides what "today" is, e.g. `Europe/Istanbul` |
| `countries` | `[]` | National days to switch on: ISO codes and/or regions, e.g. `[TR, EUROPE]` |
| `disabled-themes` | `[]` | Theme ids to switch off |
| `theme-switcher` | `true` | Theme picker in the header (a visitor's pick lasts for their browser session) |
| `animation` | `full` | `full`, `header` or `off` |
| `animation-switcher` | `true` | Visitors can change the animation mode |
| `search` | `true` | Endpoint search and the `Ctrl/⌘ K` shortcut |
| `doc-expansion` | `none` | Controller cards: `none` (collapsed), `list` (open) or `full`. springdoc's `springdoc.swagger-ui.doc-expansion` wins if set |
| `servers-bar` | `false` | Show Swagger UI's servers/authorize bar again |
| `links` | `[]` | Header links, see below |
| `replace-swagger-ui` | `forward` | `/swagger-ui.html` shows Calendoc (`forward`), sends to it (`redirect`), or is left alone (`off`). Add `?classic` for the original |
| `replace-paths` | springdoc's path + the usual ones | URLs taken over |
| `swagger-ui` | `auto` | Which Swagger UI files to serve: `auto`, `app` or `bundled` |
| `api-docs-path` | `springdoc.api-docs.path` | Where the OpenAPI document lives |
| `font.family` | your OS's UI font | Font for all text |
| `font.mono-family` | your OS's monospace font | Font for code and paths |
| `font.css-url` | none | An https stylesheet that provides the fonts (e.g. Google Fonts) |
| `custom-themes` | `[]` | Your own themes and special days, see [below](#your-own-themes) |
| `date` | none | Pretend today is this date. For demos and screenshots only |

**Links**

```yaml
calendoc:
  links:
    - type: teams            # teams | slack | email | github | gitlab | docs | wiki | url (picks the icon)
      label: Team channel
      url: https://teams.microsoft.com/l/channel/...
    - type: email
      label: Mail the team
      url: cafe-team@example.com         # a bare address becomes mailto:
    - type: github
      label: Repository
      url: https://github.com/acme/cafe-api
```

Only `http`, `https` and `mailto` links are accepted; anything else is dropped with a warning in the log.

---

## Recipes

**Keep it calm in production, fun in dev**

```yaml
# application-prod.yml
calendoc:
  animation: header
```

**One theme all year**

```yaml
calendoc:
  theme: winter
  theme-switcher: false
```

**Turkish national days, no Christmas**

```yaml
calendoc:
  countries: [TR]
  disabled-themes: [christmas]
  time-zone: Europe/Istanbul
```

**A corporate font**

```yaml
calendoc:
  font:
    family: "Inter, system-ui, sans-serif"
    mono-family: "JetBrains Mono, ui-monospace, monospace"
    css-url: https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono&display=swap
```

**Docs at a different URL**

```yaml
calendoc:
  path: /docs
```

**Leave `/swagger-ui.html` alone**

```yaml
calendoc:
  replace-swagger-ui: off
```

**Preview another day** (don't ship this one)

```yaml
calendoc:
  date: 2026-10-29
```

Or without restarting: `/calendoc?theme=tr-republic-day`.

**A fixed date in tests**

```java
@Bean
Clock calendocClock() {
    return Clock.fixed(Instant.parse("2026-12-20T10:00:00Z"), ZoneOffset.UTC);
}
```

---

## Your own themes

Company anniversary? Hackathon week? The day production didn't go down? In YAML:

```yaml
calendoc:
  custom-themes:
    - id: company-anniversary
      name: 25 years of Acme
      from: "09-14"
      to: "09-15"
      effects: [season, confetti]
      palette:
        primary: "#004b87"
        header: "#002f55"
        effect-colors: ["#004b87", "#f5a800"]
    - id: mothers-day
      name: Mother's Day
      country: US                # only when US (or a region with it) is in calendoc.countries
      month: 5
      ordinal: 2                 # 2nd ...
      day-of-week: SUNDAY        # ... Sunday of May. Use ordinal -1 for "last".
      effects: [hearts]
      palette:
        primary: "#b5446e"
```

| Field | Meaning |
|---|---|
| `id` | Unique id. Reuse a built-in id (say `winter`) to replace that theme |
| `name` | Shown in the theme picker |
| `kind` | `holiday` (default) or `season` |
| `from`, `to` | `MM-dd`. Can wrap the year end (`12-31` → `01-01`) |
| `month`, `ordinal`, `day-of-week`, `days-before`, `days-after` | For days like "4th Thursday of November" |
| `country` | ISO code; the theme is active only if listed in `calendoc.countries` |
| `priority` | Higher wins when special days overlap (built-ins: 10 – 40; default 25) |
| `palette` | `primary`, `accent`, `background`, `surface`, `text`, `header`, `effect-colors` |
| `effects` | Any of the [effects](#animations), plus `season` |

Or in code:

```java
@Bean
Theme hackathonWeek() {
    return new Theme("hackathon", "Hackathon week", ThemeKind.HOLIDAY,
            DateRule.fixed("06-10", "06-14"), null, 25,
            new Palette("#6c2bd9", "#00c2a8", "#f8f6ff", "#ffffff", "#1d1530", "#3a1780",
                    List.of("#6c2bd9", "#00c2a8")),
            List.of("confetti"));
}
```

---

## Compatibility

| | Supported |
|---|---|
| Java | 17+ |
| Spring Boot | 3.x, Spring MVC (servlet). WebFlux is on the roadmap |
| springdoc-openapi | 2.x, your own (required; Calendoc doesn't bring one). Checked with 2.6.0, 2.8.5, 2.8.9 and 2.9.0 |
| Swagger UI | 5.x (yours if present, else the bundled 5.32.5). Checked against 5.17.14, 5.18.2, 5.32.5 and the newest 5.x every week |
| Browsers | Current Chrome, Edge, Firefox, Safari |

---

## Accessibility, performance and privacy

- **Reduced motion** is respected everywhere; the header switch turns animations off for anyone.
- Keyboard first: `Ctrl/⌘ K` or `/` to search, arrows and `Enter` to go, `Esc` to close.
- **Light:** a few static files and one small JSON per page load. Animations run in the visitor's
  browser on a single canvas and pause in background tabs.
- **Private:** nothing leaves your server. The only outside request is a font stylesheet, and only
  if you configure `font.css-url`.
- Calendoc's own endpoints are hidden from your OpenAPI document.

---

## FAQ

**Will my architect be upset?**
`animation: header`. Now it's tasteful. Still too much? `animation: off`. You keep the colours, the
logos and the much shorter road to your endpoints.

**Is Swagger UI still in there?**
All of it: try-it-out, schemas, authorize. Calendoc changes how you get there, not what you can do.

**The title says "OpenAPI definition v0". Where do I change it?**
In your app. That is springdoc's default when no title is set. Define an `OpenAPI` bean:

```java
@Bean
OpenAPI openAPI() {
    return new OpenAPI().info(new Info().title("Corner Café API").version("1.3.0")
            .description("Browse the menu, order coffee and collect loyalty stamps."));
}
```

**Can I still reach the plain Swagger UI?**
`/swagger-ui/index.html?classic`, if your app has springdoc's UI module.

**Our docs are behind a VPN with no internet. Will it work?**
Yes. Swagger UI is bundled and the default fonts are your OS's own.

**I changed the theme in the picker and now it's stuck.**
It isn't: your pick lasts for the browser session. Choose *Auto* to go back to the calendar.

**Do I really have to ship the sleigh?**
No. `disabled-themes: [christmas]`. We won't take it personally. Much.

---

## Demo and screenshots

- `docs/demo/index.html` is a single-file demo on real Swagger UI. Rebuild it with
  `python3 demo/build.py` (run `DemoThemesExport` first if you changed `BuiltInThemes`).
  Turn on GitHub Pages for the `docs/` folder to publish it.
- `python3 demo/badges.py` redraws the national-day badge sheet (`docs/national-days.png`).
- `python3 demo/screenshots.py` takes a screenshot of every theme from a running app
  (needs [Playwright](https://playwright.dev/python/)).
- `python3 demo/ui-check.py` checks every place where Calendoc relies on Swagger UI's page (hidden
  blocks, tag cards, search, tag bar, authorize, animation modes). The *Swagger UI compatibility*
  workflow runs it against several Swagger UI versions on every push and every Monday, and keeps the
  screenshots.

## Roadmap

- Logos for custom themes (`emblem:` in YAML)
- More countries' national days
- Moving religious holidays (lunar calendar) through a pluggable date source
- Dark mode
- WebFlux support

## Contributing

Issues and pull requests are welcome.

- **A national day:** add a `Theme` to `BuiltInThemes` with its ISO country code (the `national(...)`
  and `flag(...)` helpers do most of the work), a line in `ThemeResolverTest`, and a badge in
  `emblems.js` (`flagBadge(...)` draws flag-style ones). New country? Add it to its `Region` and to
  `REGIONS` in `demo/shim.js`.
- **An effect:** add it to `effects.js` and list it in this README.
- Run `mvn verify` before you push.

## License

[Apache License 2.0](LICENSE). Cal the calendar is part of this project and shares its license.

Calendoc bundles an unmodified copy of [Swagger UI](https://github.com/swagger-api/swagger-ui)
(© SmartBear Software, Apache 2.0) for apps that don't bring their own; see [NOTICE](NOTICE).
"Swagger" is a trademark of SmartBear Software. Calendoc is an independent project and is not
affiliated with or endorsed by SmartBear Software.
