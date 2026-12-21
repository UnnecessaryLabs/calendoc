package io.github.unnecessarylabs.calendoc.theme;

import java.time.DayOfWeek;
import java.util.List;

import static io.github.unnecessarylabs.calendoc.theme.DateRule.day;
import static io.github.unnecessarylabs.calendoc.theme.DateRule.fixed;
import static io.github.unnecessarylabs.calendoc.theme.DateRule.nthWeekday;
import static io.github.unnecessarylabs.calendoc.theme.ThemeKind.HOLIDAY;
import static io.github.unnecessarylabs.calendoc.theme.ThemeKind.SEASON;

/**
 * Themes shipped with Calendoc.
 * <p>
 * Seasons and global days are always on. National days are switched on per country with
 * {@code calendoc.countries}, e.g. {@code [TR, US]}.
 */
public final class BuiltInThemes {

    /** Priorities: solemn days > national days > global special days > long holiday windows. */
    static final int SOLEMN = 40;
    static final int NATIONAL = 30;
    static final int SPECIAL_DAY = 20;
    static final int HOLIDAY_SEASON = 10;

    private BuiltInThemes() {
    }

    public static List<Theme> all() {
        List<Theme> all = new java.util.ArrayList<>(core());
        all.addAll(europe());
        all.addAll(americas());
        return List.copyOf(all);
    }

    private static List<Theme> core() {
        return List.of(
                // ---- Seasons (northern-hemisphere dates; mirrored automatically for the south)
                new Theme("winter", "Winter", SEASON, fixed("12-01", "02-29"), null, 0,
                        new Palette("#1e4e79", "#5fa8d3", "#f3f8fd", "#ffffff", "#1b2a38", "#16324f",
                                List.of("#9fc3e6", "#c7ddf2", "#ffffff")),
                        List.of("snow")),
                new Theme("spring", "Spring", SEASON, fixed("03-01", "05-31"), null, 0,
                        new Palette("#3d8b5a", "#e57fae", "#f7fbf4", "#ffffff", "#22322a", "#2f6b45",
                                List.of("#f6b8d1", "#fbd5e3", "#c9e7b8")),
                        List.of("petals")),
                new Theme("summer", "Summer", SEASON, fixed("06-01", "08-31"), null, 0,
                        new Palette("#0a7ea4", "#f4a300", "#f2fbfd", "#ffffff", "#10303b", "#075e7a",
                                List.of("#ffd166", "#06aed5", "#ffffff")),
                        List.of("surfer", "beach")),
                new Theme("autumn", "Autumn", SEASON, fixed("09-01", "11-30"), null, 0,
                        new Palette("#a4501d", "#d98b2b", "#fcf7f1", "#ffffff", "#3a2618", "#6e3514",
                                List.of("#d9822b", "#b5541c", "#e9b44c")),
                        List.of("leaves")),

                // ---- Global special days
                new Theme("christmas", "Christmas", HOLIDAY, fixed("12-15", "12-26"), null, HOLIDAY_SEASON,
                        new Palette("#b3262f", "#1f7a4d", "#fbf6f2", "#ffffff", "#2b1d1d", "#7f1d22",
                                List.of("#b9cadb", "#dfe8f1", "#ffffff")),
                        List.of("season", "santa")),
                new Theme("new-year", "New Year", HOLIDAY, fixed("12-31", "01-01"), null, SPECIAL_DAY,
                        new Palette("#8a6d1d", "#c9a227", "#fbf8ef", "#ffffff", "#2a2414", "#1f1a0e",
                                List.of("#c9a227", "#f2d16b", "#e5e5e5", "#b3262f")),
                        List.of("season", "fireworks")),
                new Theme("valentines-day", "Valentine's Day", HOLIDAY, fixed("02-13", "02-14"), null, SPECIAL_DAY,
                        new Palette("#c2185b", "#ff6f91", "#fff5f8", "#ffffff", "#3b1424", "#8e1047",
                                List.of("#e91e63", "#ff6f91", "#ffb3c6")),
                        List.of("hearts")),
                new Theme("womens-day", "International Women's Day", HOLIDAY, day("03-08"), null, SPECIAL_DAY,
                        new Palette("#6a3d9a", "#c77dff", "#f8f4fc", "#ffffff", "#2a1b3a", "#4b2770",
                                List.of("#c77dff", "#e0aaff", "#ffffff")),
                        List.of("petals")),

                // ---- Türkiye (TR)
                new Theme("tr-childrens-day", "23 Nisan Ulusal Egemenlik ve Çocuk Bayramı", HOLIDAY,
                        day("04-23"), "TR", NATIONAL, turkishRed(), List.of("bunting-tr", "balloons")),
                new Theme("tr-youth-day", "19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı", HOLIDAY,
                        day("05-19"), "TR", NATIONAL, turkishRed(), List.of("bunting-tr", "confetti")),
                new Theme("tr-victory-day", "30 Ağustos Zafer Bayramı", HOLIDAY,
                        day("08-30"), "TR", NATIONAL, turkishRed(), List.of("bunting-tr", "fireworks")),
                new Theme("tr-republic-day", "29 Ekim Cumhuriyet Bayramı", HOLIDAY,
                        fixed("10-28", "10-29"), "TR", NATIONAL, turkishRed(), List.of("bunting-tr", "fireworks")),
                new Theme("tr-ataturk-commemoration", "10 Kasım Atatürk'ü Anma Günü", HOLIDAY,
                        day("11-10"), "TR", SOLEMN,
                        new Palette("#3c3c3c", "#7a7a7a", "#f4f4f4", "#ffffff", "#1e1e1e", "#111111", List.of()),
                        List.of()),

                // ---- United States (US)
                new Theme("us-independence-day", "Independence Day", HOLIDAY,
                        fixed("07-03", "07-04"), "US", NATIONAL,
                        new Palette("#1d3a8a", "#c8102e", "#f6f8fc", "#ffffff", "#111a33", "#0a1f5c",
                                List.of("#c8102e", "#ffffff", "#1d3a8a")),
                        List.of("bunting", "fireworks")),
                new Theme("us-thanksgiving", "Thanksgiving", HOLIDAY,
                        nthWeekday(11, 4, DayOfWeek.THURSDAY).around(1, 1), "US", NATIONAL,
                        new Palette("#9c4a1a", "#d4a017", "#fbf5ec", "#ffffff", "#33200f", "#5e2c0e",
                                List.of("#d4a017", "#9c4a1a")),
                        List.of("leaves")),
                new Theme("us-halloween", "Halloween", HOLIDAY,
                        fixed("10-30", "10-31"), "US", SPECIAL_DAY,
                        new Palette("#e66a00", "#6a2c91", "#fdf6ef", "#ffffff", "#24160c", "#2b1838",
                                List.of("#e66a00", "#6a2c91", "#2b1838")),
                        List.of("leaves"))
        );
    }

    // ------------------------------------------------------------------ Europe
    private static List<Theme> europe() {
        return List.of(
                national("de-unity-day", "Tag der Deutschen Einheit", day("10-03"), "DE",
                        flag("#b00000", "#b00000", "#151515", "#fbf8f2", "#000000", "#dd0000", "#ffcc00"), "bunting", "confetti"),
                national("fr-bastille-day", "Fête nationale (14 juillet)", day("07-14"), "FR",
                        flag("#0055a4", "#ef4135", "#003a75", "#f5f8fc", "#0055a4", "#ffffff", "#ef4135"), "bunting", "fireworks"),
                national("it-republic-day", "Festa della Repubblica", day("06-02"), "IT",
                        flag("#008c45", "#cd212a", "#00592b", "#f5faf6", "#008c45", "#ffffff", "#cd212a"), "bunting", "confetti"),
                national("es-national-day", "Fiesta Nacional de España", day("10-12"), "ES",
                        flag("#aa151b", "#d29b00", "#7a0f13", "#fdf8ee", "#aa151b", "#f1bf00"), "bunting", "confetti"),
                national("pt-portugal-day", "Dia de Portugal", day("06-10"), "PT",
                        flag("#046a38", "#da291c", "#034a27", "#f4faf6", "#046a38", "#da291c", "#ffe900"), "bunting", "confetti"),
                national("nl-kings-day", "Koningsdag", DateRule.observed("04-27", DayOfWeek.SUNDAY, -1), "NL",
                        flag("#e66b00", "#21468b", "#9c4700", "#fff7ef", "#ff7f00", "#ae1c28", "#ffffff", "#21468b"), "bunting", "confetti"),
                national("be-national-day", "Nationale feestdag / Fête nationale", day("07-21"), "BE",
                        flag("#c8102e", "#e0b400", "#151515", "#fdfbf0", "#000000", "#fdda24", "#ef3340"), "bunting", "fireworks"),
                national("ie-st-patricks-day", "St Patrick's Day", day("03-17"), "IE",
                        flag("#169b62", "#ff883e", "#0d6b42", "#f2faf5", "#169b62", "#ffffff", "#ff883e"), "bunting", "confetti"),
                new Theme("gb-bonfire-night", "Bonfire Night", HOLIDAY, day("11-05"), "GB", SPECIAL_DAY,
                        flag("#c8102e", "#f4a300", "#012169", "#f4f6fb", "#ffd166", "#ef476f", "#ffffff", "#f4a300"),
                        List.of("season", "fireworks")),
                national("pl-constitution-day", "Święto Konstytucji 3 Maja", day("05-03"), "PL",
                        flag("#dc143c", "#dc143c", "#9e0e2b", "#fdf5f7", "#ffffff", "#dc143c"), "bunting", "confetti"),
                national("pl-independence-day", "Narodowe Święto Niepodległości", day("11-11"), "PL",
                        flag("#dc143c", "#dc143c", "#9e0e2b", "#fdf5f7", "#ffffff", "#dc143c"), "bunting", "confetti"),
                national("se-national-day", "Sveriges nationaldag", day("06-06"), "SE",
                        flag("#006aa7", "#d9a900", "#004b78", "#f3f8fc", "#006aa7", "#fecc02"), "bunting", "confetti"),
                national("no-constitution-day", "Grunnlovsdagen (17. mai)", day("05-17"), "NO",
                        flag("#ba0c2f", "#00205b", "#00205b", "#fbf5f7", "#ba0c2f", "#ffffff", "#00205b"), "bunting", "confetti"),
                national("dk-constitution-day", "Grundlovsdag", day("06-05"), "DK",
                        flag("#c8102e", "#c8102e", "#8e0b20", "#fdf5f6", "#c8102e", "#ffffff"), "bunting", "confetti"),
                // a dignified day: candles in windows, no fireworks
                national("fi-independence-day", "Itsenäisyyspäivä", day("12-06"), "FI",
                        flag("#002f6c", "#5b8fd6", "#002f6c", "#f3f6fb", "#ffffff", "#002f6c"), "season"),
                national("at-national-day", "Nationalfeiertag", day("10-26"), "AT",
                        flag("#c8102e", "#c8102e", "#8e0b20", "#fdf5f6", "#c8102e", "#ffffff"), "bunting", "confetti"),
                national("ch-national-day", "Bundesfeier / Fête nationale", day("08-01"), "CH",
                        flag("#da291c", "#da291c", "#9c1d14", "#fdf5f4", "#da291c", "#ffffff"), "bunting", "fireworks"),
                national("gr-independence-day", "Ημέρα της Ανεξαρτησίας", day("03-25"), "GR",
                        flag("#0d5eaf", "#0d5eaf", "#084283", "#f3f7fc", "#0d5eaf", "#ffffff"), "bunting", "confetti")
        );
    }

    // ------------------------------------------------------------------ Americas (US is in core())
    private static List<Theme> americas() {
        return List.of(
                national("ca-canada-day", "Canada Day", day("07-01"), "CA",
                        flag("#d80621", "#d80621", "#9b0418", "#fdf5f6", "#d80621", "#ffffff"), "bunting", "fireworks"),
                new Theme("ca-thanksgiving", "Thanksgiving (Canada)", HOLIDAY,
                        nthWeekday(10, 2, DayOfWeek.MONDAY).around(1, 0), "CA", NATIONAL,
                        new Palette("#9c4a1a", "#d4a017", "#fbf5ec", "#ffffff", "#33200f", "#5e2c0e",
                                List.of("#d4a017", "#9c4a1a", "#d80621")),
                        List.of("leaves")),
                national("mx-independence-day", "Día de la Independencia", fixed("09-15", "09-16"), "MX",
                        flag("#006847", "#ce1126", "#004a33", "#f4faf7", "#006847", "#ffffff", "#ce1126"), "bunting", "fireworks"),
                new Theme("mx-day-of-the-dead", "Día de Muertos", HOLIDAY, fixed("11-01", "11-02"), "MX", NATIONAL,
                        new Palette("#d9480f", "#7b2cbf", "#fff8f0", "#ffffff", "#2b1a10", "#4a1f6e",
                                List.of("#f28c28", "#ffb703", "#e85d04", "#c77dff")),
                        List.of("petals")),
                national("br-independence-day", "Dia da Independência", day("09-07"), "BR",
                        flag("#009c3b", "#002776", "#006b29", "#f3faf5", "#009c3b", "#ffdf00", "#002776"), "bunting", "confetti"),
                national("ar-may-revolution", "Revolución de Mayo", day("05-25"), "AR",
                        flag("#4a8fd1", "#e2a10a", "#2a6aa8", "#f3f8fd", "#74acdf", "#ffffff", "#f6b40e"), "bunting", "confetti"),
                national("ar-independence-day", "Día de la Independencia", day("07-09"), "AR",
                        flag("#4a8fd1", "#e2a10a", "#2a6aa8", "#f3f8fd", "#74acdf", "#ffffff", "#f6b40e"), "bunting", "confetti")
        );
    }

    private static Theme national(String id, String name, DateRule rule, String country, Palette palette,
                                  String... effects) {
        return new Theme(id, name, HOLIDAY, rule, country, NATIONAL, palette, List.of(effects));
    }

    /** Palette from a flag: the flag's colours drive the pennants, confetti and fireworks. */
    private static Palette flag(String primary, String accent, String header, String background, String... flagColors) {
        return new Palette(primary, accent, background, "#ffffff", "#1f2328", header, List.of(flagColors));
    }

    private static Palette turkishRed() {
        return new Palette("#c8102e", "#e30a17", "#fdf5f5", "#ffffff", "#2a1214", "#a00d24",
                List.of("#e30a17", "#ffffff", "#c8102e"));
    }
}
