package io.github.unnecessarylabs.calendoc.theme;

import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

/**
 * Groups of countries that can be switched on together. In {@code calendoc.countries} region names and
 * ISO country codes can be mixed freely, e.g. {@code [TR, EUROPE]}.
 */
public enum Region {
    EUROPE("AT", "BE", "CH", "DE", "DK", "ES", "FI", "FR", "GB", "GR", "IE", "IT", "NL", "NO", "PL", "PT", "SE"),
    NORTH_AMERICA("CA", "MX", "US"),
    SOUTH_AMERICA("AR", "BR"),
    LATIN_AMERICA("AR", "BR", "MX"),
    AMERICAS("AR", "BR", "CA", "MX", "US"),
    /** Every country Calendoc knows, including ones added by custom themes. */
    ALL();

    private final Set<String> countries;

    Region(String... countries) {
        this.countries = Set.of(countries);
    }

    public Set<String> countries() {
        return countries;
    }

    /** Accepts EUROPE, europe, north-america, North America... */
    public static Optional<Region> parse(String value) {
        if (value == null) return Optional.empty();
        String v = value.trim().toUpperCase(Locale.ROOT).replace('-', '_').replace(' ', '_');
        for (Region r : values()) {
            if (r.name().equals(v)) return Optional.of(r);
        }
        return Optional.empty();
    }

    /** Result of expanding a mixed list of regions and country codes. */
    public record Selection(Set<String> countries, boolean all) {
        public boolean includes(String country) {
            return all || countries.contains(country);
        }
    }

    public static Selection expand(Collection<String> entries) {
        Set<String> out = new LinkedHashSet<>();
        boolean all = false;
        if (entries != null) {
            for (String e : entries) {
                if (e == null || e.isBlank()) continue;
                Optional<Region> r = parse(e);
                if (r.isPresent()) {
                    if (r.get() == ALL) all = true;
                    out.addAll(r.get().countries());
                } else {
                    String code = e.trim().toUpperCase(Locale.ROOT);
                    // YAML reads an unquoted NO (Norway) as the boolean false
                    out.add(code.equals("FALSE") ? "NO" : code);
                }
            }
        }
        return new Selection(Set.copyOf(out), all);
    }
}
