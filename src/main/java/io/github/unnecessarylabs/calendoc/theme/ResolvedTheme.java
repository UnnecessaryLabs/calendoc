package io.github.unnecessarylabs.calendoc.theme;

import java.util.List;

/**
 * The theme the page should show right now: a season, optionally with a holiday layered on top.
 *
 * @param id        id of the dominant theme (the holiday if there is one, else the season)
 * @param name      display name of the dominant theme
 * @param palette   holiday palette if it defines one, else the season palette
 * @param effects   season effects followed by holiday effects, without duplicates
 * @param seasonId  the active season
 * @param holidayId the active holiday, or {@code null}
 */
public record ResolvedTheme(String id, String name, Palette palette, List<String> effects,
                            String seasonId, String holidayId) {
}
