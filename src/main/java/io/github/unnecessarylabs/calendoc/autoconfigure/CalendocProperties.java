package io.github.unnecessarylabs.calendoc.autoconfigure;

import io.github.unnecessarylabs.calendoc.theme.DateRule;
import io.github.unnecessarylabs.calendoc.theme.Hemisphere;
import io.github.unnecessarylabs.calendoc.theme.Palette;
import io.github.unnecessarylabs.calendoc.theme.Theme;
import io.github.unnecessarylabs.calendoc.theme.ThemeKind;
import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.DayOfWeek;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;

/** Settings under {@code calendoc.*}. */
@ConfigurationProperties(prefix = "calendoc")
public class CalendocProperties {

    /** Turn Calendoc on or off. */
    private boolean enabled = true;

    /** Where the documentation page is served. */
    private String path = "/calendoc";

    /** Page title. Defaults to spring.application.name. */
    private String title;

    /**
     * "auto" (default) picks the theme from today's date.
     * Any theme id, e.g. "summer" or "tr-republic-day", pins that theme regardless of the date.
     */
    private String theme = "auto";

    /** NORTH or SOUTH. Seasons are mirrored in the southern hemisphere. */
    private Hemisphere hemisphere = Hemisphere.NORTH;

    /** Time zone used to decide "today". Defaults to the JVM time zone. */
    private ZoneId timeZone;

    /**
     * Countries whose national days are switched on: ISO 3166 alpha-2 codes and/or regions, mixed freely,
     * e.g. [TR, EUROPE]. Regions: EUROPE, NORTH_AMERICA, SOUTH_AMERICA, LATIN_AMERICA, AMERICAS, ALL.
     */
    private List<String> countries = new ArrayList<>();

    /** Theme ids to switch off, e.g. [christmas]. */
    private List<String> disabledThemes = new ArrayList<>();

    /** Show the theme picker in the header. */
    private boolean themeSwitcher = true;

    /**
     * Where animations play by default: FULL (whole page), HEADER (header bar only) or OFF.
     * Visitors who ask their OS for reduced motion never see animations.
     */
    private AnimationMode animation = AnimationMode.FULL;

    /** Let visitors switch the animation mode (full / header / off) from the header. */
    private boolean animationSwitcher = true;

    /**
     * Show Swagger UI's servers / authorize bar. Off by default: Calendoc puts an Authorize button
     * in its header instead and try-it-out uses the first server.
     */
    private boolean serversBar = false;

    /** Which Swagger UI to serve: AUTO (the app's webjar if present, else the bundled copy), APP or BUNDLED. */
    private io.github.unnecessarylabs.calendoc.web.SwaggerUiLocator.Source swaggerUi =
            io.github.unnecessarylabs.calendoc.web.SwaggerUiLocator.Source.AUTO;

    /**
     * What to do with Swagger UI's well-known URLs (/swagger-ui.html, /swagger-ui/index.html):
     * FORWARD shows Calendoc at the same URL, REDIRECT sends the browser to calendoc.path, OFF leaves them alone.
     * Add ?classic to reach the original Swagger UI.
     */
    private io.github.unnecessarylabs.calendoc.web.SwaggerUiTakeoverFilter.Mode replaceSwaggerUi =
            io.github.unnecessarylabs.calendoc.web.SwaggerUiTakeoverFilter.Mode.FORWARD;

    /** URLs taken over. Defaults to springdoc.swagger-ui.path, /swagger-ui.html, /swagger-ui and /swagger-ui/index.html. */
    private List<String> replacePaths = new ArrayList<>();

    /**
     * How controller groups open: "none" (collapsed, default), "list" (groups open, endpoints closed)
     * or "full". springdoc's own springdoc.swagger-ui.doc-expansion, when set, takes precedence.
     */
    private String docExpansion = "none";

    /** Typography. Defaults to the platform's UI font, which reads best everywhere. */
    private final Font font = new Font();

    /** Pretend today is this date (yyyy-MM-dd). Handy for demos; leave empty in production. */
    private java.time.LocalDate date;

    /** Quick endpoint search (Ctrl/Cmd + K). */
    private boolean search = true;

    /** Path of springdoc's OpenAPI endpoint. Defaults to springdoc.api-docs.path or /v3/api-docs. */
    private String apiDocsPath;

    /** Header links: Teams channel, team e-mail, Slack, repository... */
    private List<Link> links = new ArrayList<>();

    /** Your own themes and special days; an entry with a built-in id replaces that theme. */
    private List<CustomTheme> customThemes = new ArrayList<>();

    public static class Font {
        /** CSS font-family for all text, e.g. "Inter, sans-serif". Empty = system UI font. */
        private String family;
        /** CSS font-family for code and paths, e.g. "JetBrains Mono, monospace". */
        private String monoFamily;
        /** Stylesheet that provides the fonts, e.g. a Google Fonts URL. Must be https. */
        private String cssUrl;

        public String getFamily() { return family; }
        public void setFamily(String family) { this.family = family; }
        public String getMonoFamily() { return monoFamily; }
        public void setMonoFamily(String monoFamily) { this.monoFamily = monoFamily; }
        public String getCssUrl() { return cssUrl; }
        public void setCssUrl(String cssUrl) { this.cssUrl = cssUrl; }
    }

    public static class Link {
        /** teams, slack, email, github, docs or url. Only picks the icon. */
        private String type = "url";
        private String label;
        /** http(s) or mailto URL. For type "email" a bare address is fine. */
        private String url;

        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        public String getUrl() { return url; }
        public void setUrl(String url) { this.url = url; }
    }

    public static class CustomTheme {
        private String id;
        private String name;
        private ThemeKind kind = ThemeKind.HOLIDAY;
        /** MM-dd, e.g. 05-01 */
        private String from;
        /** MM-dd, defaults to "from" */
        private String to;
        /** Alternative to from/to: month + ordinal + day-of-week, e.g. 5 / 2 / SUNDAY (Mother's Day). */
        private Integer month;
        /** 1..5, or -1 for the last one in the month */
        private Integer ordinal;
        private DayOfWeek dayOfWeek;
        private int daysBefore;
        private int daysAfter;
        /** ISO alpha-2; only active when listed in calendoc.countries. Empty means global. */
        private String country;
        private int priority = 25;
        private PaletteProperties palette;
        private List<String> effects = new ArrayList<>();

        public Theme toTheme() {
            if (id == null || id.isBlank()) {
                throw new IllegalArgumentException("calendoc.custom-themes[].id is required");
            }
            DateRule rule;
            if (from != null) {
                rule = DateRule.fixed(from, to);
            } else if (month != null && ordinal != null && dayOfWeek != null) {
                rule = DateRule.nthWeekday(month, ordinal, dayOfWeek).around(daysBefore, daysAfter);
            } else {
                throw new IllegalArgumentException("Custom theme '" + id
                        + "' needs either from/to or month/ordinal/day-of-week");
            }
            return new Theme(id, name, kind, rule, country, priority,
                    palette == null ? null : palette.toPalette(), effects);
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public ThemeKind getKind() { return kind; }
        public void setKind(ThemeKind kind) { this.kind = kind; }
        public String getFrom() { return from; }
        public void setFrom(String from) { this.from = from; }
        public String getTo() { return to; }
        public void setTo(String to) { this.to = to; }
        public Integer getMonth() { return month; }
        public void setMonth(Integer month) { this.month = month; }
        public Integer getOrdinal() { return ordinal; }
        public void setOrdinal(Integer ordinal) { this.ordinal = ordinal; }
        public DayOfWeek getDayOfWeek() { return dayOfWeek; }
        public void setDayOfWeek(DayOfWeek dayOfWeek) { this.dayOfWeek = dayOfWeek; }
        public int getDaysBefore() { return daysBefore; }
        public void setDaysBefore(int daysBefore) { this.daysBefore = daysBefore; }
        public int getDaysAfter() { return daysAfter; }
        public void setDaysAfter(int daysAfter) { this.daysAfter = daysAfter; }
        public String getCountry() { return country; }
        public void setCountry(String country) { this.country = country; }
        public int getPriority() { return priority; }
        public void setPriority(int priority) { this.priority = priority; }
        public PaletteProperties getPalette() { return palette; }
        public void setPalette(PaletteProperties palette) { this.palette = palette; }
        public List<String> getEffects() { return effects; }
        public void setEffects(List<String> effects) { this.effects = effects; }
    }

    public static class PaletteProperties {
        private String primary;
        private String accent;
        private String background = "#ffffff";
        private String surface = "#ffffff";
        private String text = "#1f2328";
        private String header;
        private List<String> effectColors = new ArrayList<>();

        Palette toPalette() {
            String p = primary == null ? "#1e4e79" : primary;
            return new Palette(p, accent == null ? p : accent, background, surface, text,
                    header == null ? p : header, effectColors);
        }

        public String getPrimary() { return primary; }
        public void setPrimary(String primary) { this.primary = primary; }
        public String getAccent() { return accent; }
        public void setAccent(String accent) { this.accent = accent; }
        public String getBackground() { return background; }
        public void setBackground(String background) { this.background = background; }
        public String getSurface() { return surface; }
        public void setSurface(String surface) { this.surface = surface; }
        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
        public String getHeader() { return header; }
        public void setHeader(String header) { this.header = header; }
        public List<String> getEffectColors() { return effectColors; }
        public void setEffectColors(List<String> effectColors) { this.effectColors = effectColors; }
    }

    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public String getPath() { return path; }
    public void setPath(String path) { this.path = path; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }
    public Hemisphere getHemisphere() { return hemisphere; }
    public void setHemisphere(Hemisphere hemisphere) { this.hemisphere = hemisphere; }
    public ZoneId getTimeZone() { return timeZone; }
    public void setTimeZone(ZoneId timeZone) { this.timeZone = timeZone; }
    public List<String> getCountries() { return countries; }
    public void setCountries(List<String> countries) { this.countries = countries; }
    public List<String> getDisabledThemes() { return disabledThemes; }
    public void setDisabledThemes(List<String> disabledThemes) { this.disabledThemes = disabledThemes; }
    public boolean isThemeSwitcher() { return themeSwitcher; }
    public void setThemeSwitcher(boolean themeSwitcher) { this.themeSwitcher = themeSwitcher; }
    public AnimationMode getAnimation() { return animation; }
    public void setAnimation(AnimationMode animation) { this.animation = animation; }
    public boolean isAnimationSwitcher() { return animationSwitcher; }
    public void setAnimationSwitcher(boolean animationSwitcher) { this.animationSwitcher = animationSwitcher; }
    public boolean isServersBar() { return serversBar; }
    public void setServersBar(boolean serversBar) { this.serversBar = serversBar; }
    public io.github.unnecessarylabs.calendoc.web.SwaggerUiLocator.Source getSwaggerUi() { return swaggerUi; }
    public void setSwaggerUi(io.github.unnecessarylabs.calendoc.web.SwaggerUiLocator.Source swaggerUi) { this.swaggerUi = swaggerUi; }
    public Font getFont() { return font; }
    public String getDocExpansion() { return docExpansion; }
    public void setDocExpansion(String docExpansion) { this.docExpansion = docExpansion; }
    public io.github.unnecessarylabs.calendoc.web.SwaggerUiTakeoverFilter.Mode getReplaceSwaggerUi() { return replaceSwaggerUi; }
    public void setReplaceSwaggerUi(io.github.unnecessarylabs.calendoc.web.SwaggerUiTakeoverFilter.Mode replaceSwaggerUi) { this.replaceSwaggerUi = replaceSwaggerUi; }
    public List<String> getReplacePaths() { return replacePaths; }
    public void setReplacePaths(List<String> replacePaths) { this.replacePaths = replacePaths; }
    public java.time.LocalDate getDate() { return date; }
    public void setDate(java.time.LocalDate date) { this.date = date; }
    public boolean isSearch() { return search; }
    public void setSearch(boolean search) { this.search = search; }
    public String getApiDocsPath() { return apiDocsPath; }
    public void setApiDocsPath(String apiDocsPath) { this.apiDocsPath = apiDocsPath; }
    public List<Link> getLinks() { return links; }
    public void setLinks(List<Link> links) { this.links = links; }
    public List<CustomTheme> getCustomThemes() { return customThemes; }
    public void setCustomThemes(List<CustomTheme> customThemes) { this.customThemes = customThemes; }
}
