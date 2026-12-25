# Changelog

## Unreleased

### Fixed
- The version chip no longer shows "vv0" when the API version already starts with "v".
- `countries: [NO]` works without quotes. YAML turns a bare `NO` into `false`, so Norway was ignored.

## 0.2.0

### Changed
- **New home: [UnnecessaryLabs](https://github.com/UnnecessaryLabs).** The Maven coordinates are now
  `io.github.unnecessarylabs:calendoc-spring-boot-starter`, and the Java packages moved from
  `io.github.ozkangunduz.calendoc` to `io.github.unnecessarylabs.calendoc`.
  The old coordinates get a relocation POM, so Maven tells anyone still using them where Calendoc went.
  Configuration (`calendoc.*`) is unchanged.

### Upgrading from 0.1.x
- Change the `groupId` to `io.github.unnecessarylabs`.
- Only if you referenced Calendoc classes in code (custom `Theme` beans, `DateRule`, …): replace
  `io.github.ozkangunduz.calendoc` with `io.github.unnecessarylabs.calendoc` in your imports.

## 0.1.2

### Fixed
- **"No API definition provided" with springdoc groups.** When springdoc has a single group (one
  `GroupedOpenApi` bean or one `springdoc.swagger-ui.urls` entry), it lists the document only under
  `urls`. Calendoc's page now loads it.

## 0.1.1

### Fixed
- **Startup failure in apps that already use springdoc.** 0.1.0 brought `springdoc-openapi-starter-webmvc-api`
  2.9.0 with it. When Calendoc was declared before the app's own springdoc, Maven could mix the two versions
  and the app failed with `Unable to read meta-data for class org.springdoc.core.configuration.SpringDocUIConfiguration`.
  Calendoc no longer brings springdoc. The app's own springdoc is always the one used.

### Added
- A startup warning when there is no springdoc and no `calendoc.api-docs-path`, instead of an empty page.
- CI starts a sample application with Calendoc declared before springdoc, on Spring Boot 3.3, 3.4 and 3.5
  with springdoc 2.6.0, 2.8.5, 2.8.9 and 2.9.0, and once without springdoc.

### Upgrading from 0.1.0
- If you added an `<exclusion>` for `org.springdoc` as a workaround, you can remove it.
- If your app has no springdoc yet, add `org.springdoc:springdoc-openapi-starter-webmvc-ui`.

## 0.1.0

First release.
