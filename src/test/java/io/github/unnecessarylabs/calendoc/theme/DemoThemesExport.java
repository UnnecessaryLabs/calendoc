package io.github.unnecessarylabs.calendoc.theme;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Writes the built-in themes to demo/themes.json so the static demo page uses exactly the
 * library's definitions. Run from the project root:
 * {@code mvn -q test-compile exec:java -Dexec.classpathScope=test -Dexec.mainClass=io.github.unnecessarylabs.calendoc.theme.DemoThemesExport}
 * or simply run main() from your IDE.
 */
public final class DemoThemesExport {

    public static void main(String[] args) throws Exception {
        String json = BuiltInThemes.all().stream().map(DemoThemesExport::theme)
                .collect(Collectors.joining(",\n  ", "[\n  ", "\n]\n"));
        Path out = Path.of(args.length > 0 ? args[0] : "demo/themes.json");
        Files.writeString(out, json);
        System.out.println("Wrote " + out.toAbsolutePath());
    }

    private static String theme(Theme t) {
        return "{\"id\":" + q(t.id()) + ",\"name\":" + q(t.name())
                + ",\"kind\":" + q(t.kind().name().toLowerCase())
                + ",\"country\":" + q(t.country())
                + ",\"priority\":" + t.priority()
                + ",\"rule\":" + rule(t.rule())
                + ",\"palette\":" + palette(t.palette())
                + ",\"effects\":" + list(t.effects()) + "}";
    }

    private static String rule(DateRule r) {
        if (r instanceof DateRule.Fixed f) {
            return "{\"type\":\"fixed\",\"from\":" + q(md(f.from())) + ",\"to\":" + q(md(f.to())) + "}";
        }
        if (r instanceof DateRule.Observed o) {
            return "{\"type\":\"observed\",\"day\":" + q(md(o.day())) + ",\"ifOn\":" + o.ifFallsOn().getValue()
                    + ",\"shift\":" + o.shiftDays() + "}";
        }
        DateRule.NthWeekday n = (DateRule.NthWeekday) r;
        return "{\"type\":\"nth\",\"month\":" + n.month() + ",\"ordinal\":" + n.ordinal()
                + ",\"dayOfWeek\":" + n.dayOfWeek().getValue()
                + ",\"before\":" + n.daysBefore() + ",\"after\":" + n.daysAfter() + "}";
    }

    private static String md(java.time.MonthDay m) {
        return String.format("%02d-%02d", m.getMonthValue(), m.getDayOfMonth());
    }

    private static String palette(Palette p) {
        if (p == null) return "null";
        return "{\"primary\":" + q(p.primary()) + ",\"accent\":" + q(p.accent())
                + ",\"background\":" + q(p.background()) + ",\"surface\":" + q(p.surface())
                + ",\"text\":" + q(p.text()) + ",\"header\":" + q(p.header())
                + ",\"effectColors\":" + list(p.effectColors()) + "}";
    }

    private static String list(List<String> l) {
        return l.stream().map(DemoThemesExport::q).collect(Collectors.joining(",", "[", "]"));
    }

    private static String q(String s) {
        if (s == null) return "null";
        return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
    }
}
