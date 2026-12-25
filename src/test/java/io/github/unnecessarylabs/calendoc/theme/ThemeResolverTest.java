package io.github.unnecessarylabs.calendoc.theme;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ThemeResolverTest {

    private final ThemeRegistry trUs = new ThemeRegistry(BuiltInThemes.all(), List.of(), List.of("tr", "US"), List.of());
    private final ThemeResolver north = new ThemeResolver(trUs, Hemisphere.NORTH);
    private final ThemeResolver south = new ThemeResolver(trUs, Hemisphere.SOUTH);

    @ParameterizedTest
    @CsvSource({
            "2027-01-15, winter",
            "2027-07-10, summer",
            "2028-02-29, winter",
            "2026-12-20, christmas",
            "2026-12-31, new-year",
            "2027-01-01, new-year",
            "2027-02-14, valentines-day",
            "2027-04-23, tr-childrens-day",
            "2027-10-29, tr-republic-day",
            "2027-11-10, tr-ataturk-commemoration",
            "2027-07-04, us-independence-day",
            "2026-11-26, us-thanksgiving",
            "2027-11-25, us-thanksgiving",
            "2027-11-20, autumn",
            "2027-10-31, us-halloween"
    })
    void resolvesNorthernHemisphere(LocalDate date, String expected) {
        assertThat(north.resolve(date).id()).isEqualTo(expected);
    }

    @Test
    void mirrorsSeasonsInTheSouth() {
        assertThat(south.resolve(LocalDate.of(2027, 7, 10)).id()).isEqualTo("winter");
        ResolvedTheme christmasInSydney = south.resolve(LocalDate.of(2026, 12, 20));
        assertThat(christmasInSydney.seasonId()).isEqualTo("summer");
        assertThat(christmasInSydney.effects()).containsExactly("surfer", "beach", "santa");
    }

    @Test
    void layersHolidayEffectsOnTopOfSeason() {
        assertThat(north.resolve(LocalDate.of(2026, 12, 20)).effects()).containsExactly("snow", "santa");
    }

    @Test
    void holidayEffectsReplaceSeasonEffectsUnlessAskedFor() {
        assertThat(north.resolve(LocalDate.of(2027, 2, 14)).effects()).containsExactly("hearts");
        assertThat(north.resolve(LocalDate.of(2027, 10, 29)).effects()).containsExactly("bunting-tr", "fireworks");
        assertThat(north.resolve(LocalDate.of(2027, 11, 10)).effects()).isEmpty();
    }

    @Test
    void nationalDaysNeedTheirCountry() {
        ThemeResolver globalOnly = new ThemeResolver(
                new ThemeRegistry(BuiltInThemes.all(), List.of(), List.of(), List.of()), Hemisphere.NORTH);
        assertThat(globalOnly.resolve(LocalDate.of(2027, 4, 23)).id()).isEqualTo("spring");
    }

    @Test
    void disabledThemesAreSkipped() {
        ThemeResolver noChristmas = new ThemeResolver(
                new ThemeRegistry(BuiltInThemes.all(), List.of(), List.of(), List.of("christmas")), Hemisphere.NORTH);
        assertThat(noChristmas.resolve(LocalDate.of(2026, 12, 20)).id()).isEqualTo("winter");
    }

    @Test
    void customThemeOverridesBuiltInWithSameId() {
        Theme myWinter = new Theme("winter", "My Winter", ThemeKind.SEASON, DateRule.fixed("12-01", "02-29"), null, 0,
                new Palette("#000000", "#111111", "#222222", "#333333", "#ffffff", "#000000", List.of()), List.of());
        ThemeResolver r = new ThemeResolver(
                new ThemeRegistry(BuiltInThemes.all(), List.of(myWinter), List.of(), List.of()), Hemisphere.NORTH);
        assertThat(r.resolve(LocalDate.of(2027, 1, 15)).name()).isEqualTo("My Winter");
    }

    @Test
    void fixedThemeIgnoresDate() {
        assertThat(north.resolveFixed("summer", LocalDate.of(2026, 12, 13))).get()
                .extracting(ResolvedTheme::id).isEqualTo("summer");
        assertThat(north.resolveFixed("nope", LocalDate.of(2026, 12, 13))).isEmpty();
    }

    private static String resolve(List<String> countries, String date) {
        return new ThemeResolver(new ThemeRegistry(BuiltInThemes.all(), List.of(), countries, List.of()), Hemisphere.NORTH)
                .resolve(LocalDate.parse(date)).id();
    }

    @ParameterizedTest
    @CsvSource(delimiter = ';', value = {
            "EUROPE;        2027-07-14; fr-bastille-day",
            "europe;        2027-10-03; de-unity-day",
            "TR, EUROPE;    2027-10-29; tr-republic-day",
            "AMERICAS;      2027-07-04; us-independence-day",
            "north-america; 2027-09-16; mx-independence-day",
            "LATIN_AMERICA; 2027-11-02; mx-day-of-the-dead",
            "ALL;           2027-09-07; br-independence-day",
            "EUROPE;        2027-07-04; summer",
            "CA;            2027-10-11; ca-thanksgiving",
            "ES, CA;        2026-10-12; es-national-day"
    })
    void regionsAndCountriesCanBeMixed(String countries, String date, String expected) {
        assertThat(resolve(List.of(countries.split("\\s*,\\s*")), date)).isEqualTo(expected);
    }

    @Test
    void norwaySurvivesYaml() {
        // an unquoted NO in YAML arrives as "false"
        assertThat(resolve(List.of("false"), "2026-05-17")).isEqualTo("no-constitution-day");
        assertThat(resolve(List.of("NO"), "2026-05-17")).isEqualTo("no-constitution-day");
    }

    @Test
    void kingsDayMovesWhenItFallsOnSunday() {
        assertThat(resolve(List.of("NL"), "2025-04-26")).isEqualTo("nl-kings-day");
        assertThat(resolve(List.of("NL"), "2025-04-27")).isEqualTo("spring");
        assertThat(resolve(List.of("NL"), "2027-04-27")).isEqualTo("nl-kings-day");
    }

    @Test
    void finnishIndependenceDayStaysCalm() {
        ResolvedTheme fi = new ThemeResolver(new ThemeRegistry(BuiltInThemes.all(), List.of(), List.of("FI"), List.of()),
                Hemisphere.NORTH).resolve(LocalDate.of(2026, 12, 6));
        assertThat(fi.id()).isEqualTo("fi-independence-day");
        assertThat(fi.effects()).containsExactly("snow");
    }

    @Test
    void themeIdsAreUnique() {
        assertThat(BuiltInThemes.all()).extracting(Theme::id).doesNotHaveDuplicates();
    }
}
