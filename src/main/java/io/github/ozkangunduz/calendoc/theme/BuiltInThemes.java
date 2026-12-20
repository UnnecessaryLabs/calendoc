package io.github.ozkangunduz.calendoc.theme;

import java.time.DayOfWeek;
import java.util.List;

import static io.github.ozkangunduz.calendoc.theme.DateRule.day;
import static io.github.ozkangunduz.calendoc.theme.DateRule.fixed;
import static io.github.ozkangunduz.calendoc.theme.DateRule.nthWeekday;
import static io.github.ozkangunduz.calendoc.theme.ThemeKind.HOLIDAY;
import static io.github.ozkangunduz.calendoc.theme.ThemeKind.SEASON;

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

    private static Palette turkishRed() {
        return new Palette("#c8102e", "#e30a17", "#fdf5f5", "#ffffff", "#2a1214", "#a00d24",
                List.of("#e30a17", "#ffffff", "#c8102e"));
    }
}
