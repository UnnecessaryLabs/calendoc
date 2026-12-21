package io.github.unnecessarylabs.calendoc.theme;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;

/**
 * Picks the theme for a date.
 * <ol>
 *   <li>The season comes from the date (mirrored by six months in the southern hemisphere).</li>
 *   <li>If a holiday matches, it is layered on top: its palette and effects win
 *       (use the effect id {@code season} to keep the season's effects too).</li>
 *   <li>Between holidays: higher priority wins, then the shorter (more specific) window.</li>
 * </ol>
 */
public final class ThemeResolver {

    private final ThemeRegistry registry;
    private final Hemisphere hemisphere;

    public ThemeResolver(ThemeRegistry registry, Hemisphere hemisphere) {
        this.registry = registry;
        this.hemisphere = hemisphere == null ? Hemisphere.NORTH : hemisphere;
    }

    public ResolvedTheme resolve(LocalDate date) {
        Theme season = season(date);
        Optional<Theme> holiday = holiday(date);
        if (holiday.isEmpty()) {
            return single(season, season.id(), null);
        }
        Theme h = holiday.get();
        Palette palette = h.palette() != null ? h.palette() : season.palette();
        return new ResolvedTheme(h.id(), h.name(), palette, effects(h, season), season.id(), h.id());
    }

    /** A theme chosen by id (configuration, query parameter or the theme picker). */
    public Optional<ResolvedTheme> resolveFixed(String id, LocalDate today) {
        return registry.find(id).map(t -> {
            if (t.kind() == ThemeKind.SEASON) {
                return single(t, t.id(), null);
            }
            Theme season = season(today);
            Palette palette = t.palette() != null ? t.palette() : season.palette();
            return new ResolvedTheme(t.id(), t.name(), palette, effects(t, season), season.id(), t.id());
        });
    }

    Theme season(LocalDate date) {
        LocalDate seasonDate = hemisphere == Hemisphere.SOUTH ? date.plusMonths(6) : date;
        List<Theme> seasons = registry.byKind(ThemeKind.SEASON);
        return seasons.stream()
                .filter(t -> t.rule().matches(seasonDate))
                .max(Comparator.comparingInt(Theme::priority))
                .orElse(seasons.get(0));
    }

    Optional<Theme> holiday(LocalDate date) {
        List<Theme> matches = new ArrayList<>();
        for (Theme t : registry.byKind(ThemeKind.HOLIDAY)) {
            if (t.rule().matches(date)) {
                matches.add(t);
            }
        }
        return matches.stream().max(Comparator
                .comparingInt(Theme::priority)
                .thenComparing(t -> -t.rule().lengthInDays()));
    }

    /**
     * A holiday's effects replace the season's. The special effect id {@value #SEASON_EFFECTS}
     * pulls the season's effects in at that position, e.g. {@code [season, santa]} gives snow and a
     * sleigh in a northern December but surf and a sleigh in Sydney.
     */
    public static final String SEASON_EFFECTS = "season";

    private static List<String> effects(Theme holiday, Theme season) {
        LinkedHashSet<String> out = new LinkedHashSet<>();
        for (String e : holiday.effects()) {
            if (SEASON_EFFECTS.equals(e)) out.addAll(season.effects());
            else out.add(e);
        }
        return List.copyOf(out);
    }

    private static ResolvedTheme single(Theme t, String seasonId, String holidayId) {
        return new ResolvedTheme(t.id(), t.name(), t.palette(), t.effects(), seasonId, holidayId);
    }
}
