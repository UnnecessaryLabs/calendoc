package io.github.ozkangunduz.calendoc.theme;

import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Holds the themes that are switched on for this application.
 * Custom themes replace built-in ones with the same id.
 */
public final class ThemeRegistry {

    private final Map<String, Theme> themes;
    private final List<Theme> ordered;

    /**
     * @param builtIn   built-in themes
     * @param custom    application-defined themes (override built-ins with the same id)
     * @param countries enabled countries (ISO alpha-2); global themes are always on
     * @param disabled  theme ids switched off explicitly
     */
    public ThemeRegistry(Collection<Theme> builtIn, Collection<Theme> custom,
                         Collection<String> countries, Collection<String> disabled) {
        Set<String> enabledCountries = countries == null ? Set.of()
                : countries.stream().map(c -> c.trim().toUpperCase(java.util.Locale.ROOT)).collect(Collectors.toSet());
        Set<String> off = disabled == null ? Set.of() : Set.copyOf(disabled);

        Map<String, Theme> all = new LinkedHashMap<>();
        builtIn.forEach(t -> all.put(t.id(), t));
        if (custom != null) {
            custom.forEach(t -> all.put(t.id(), t));
        }
        Map<String, Theme> active = new LinkedHashMap<>();
        all.values().stream()
                .filter(t -> !off.contains(t.id()))
                .filter(t -> t.isGlobal() || enabledCountries.contains(t.country()))
                .forEach(t -> active.put(t.id(), t));
        if (active.values().stream().noneMatch(t -> t.kind() == ThemeKind.SEASON)) {
            throw new IllegalStateException("Calendoc needs at least one season theme");
        }
        this.themes = Map.copyOf(active);
        this.ordered = List.copyOf(active.values());
    }

    public List<Theme> all() {
        return ordered;
    }

    public List<Theme> byKind(ThemeKind kind) {
        return ordered.stream().filter(t -> t.kind() == kind).toList();
    }

    public Optional<Theme> find(String id) {
        return Optional.ofNullable(id).map(themes::get);
    }
}
