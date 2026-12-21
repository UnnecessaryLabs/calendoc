package io.github.unnecessarylabs.calendoc.theme;

import java.util.List;
import java.util.Locale;
import java.util.Objects;

/**
 * A theme definition.
 *
 * @param id       unique id, e.g. {@code winter}, {@code tr-republic-day}
 * @param name     display name
 * @param kind     season (base layer) or holiday (special day on top)
 * @param rule     when the theme is active; for seasons this is the northern-hemisphere range
 * @param country  ISO 3166 alpha-2 code for national days, {@code null} for global themes
 * @param priority higher wins when several holidays match the same day
 * @param palette  colors, may be {@code null} for a holiday that only adds effects
 * @param effects  effect ids rendered by the front end, e.g. {@code snow}, {@code santa}, {@code confetti}
 */
public record Theme(String id, String name, ThemeKind kind, DateRule rule, String country,
                    int priority, Palette palette, List<String> effects) {

    public Theme {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(kind, "kind");
        Objects.requireNonNull(rule, "rule");
        name = name == null || name.isBlank() ? id : name;
        country = country == null || country.isBlank() ? null : country.trim().toUpperCase(Locale.ROOT);
        effects = effects == null ? List.of() : List.copyOf(effects);
        if (kind == ThemeKind.SEASON && palette == null) {
            throw new IllegalArgumentException("Season theme '" + id + "' needs a palette");
        }
    }

    public boolean isGlobal() {
        return country == null;
    }
}
