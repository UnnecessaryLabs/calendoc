package io.github.unnecessarylabs.calendoc.theme;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.MonthDay;
import java.time.temporal.TemporalAdjusters;
import java.util.Objects;

/** Decides whether a theme is active on a given date. */
public sealed interface DateRule permits DateRule.Fixed, DateRule.NthWeekday, DateRule.Observed {

    boolean matches(LocalDate date);

    /** Length of the active window in days; shorter windows win ties between holidays. */
    int lengthInDays();

    /** Same days every year, e.g. 10-29, or 12-15..12-26. The range may wrap the year end. */
    static Fixed fixed(String from, String to) {
        return new Fixed(parse(from), parse(to == null || to.isBlank() ? from : to));
    }

    static Fixed day(String monthDay) {
        return fixed(monthDay, monthDay);
    }

    /** The n-th weekday of a month, e.g. 4th Thursday of November. Use ordinal -1 for "last". */
    static NthWeekday nthWeekday(int month, int ordinal, DayOfWeek dayOfWeek) {
        return new NthWeekday(month, ordinal, dayOfWeek, 0, 0);
    }

    /**
     * A fixed day that moves when it falls on a given weekday, e.g. Dutch King's Day:
     * 04-27, or 04-26 when the 27th is a Sunday ({@code observed("04-27", SUNDAY, -1)}).
     */
    static Observed observed(String monthDay, DayOfWeek ifFallsOn, int shiftDays) {
        return new Observed(parse(monthDay), ifFallsOn, shiftDays);
    }

    private static MonthDay parse(String value) {
        Objects.requireNonNull(value, "date must not be null");
        return MonthDay.parse("--" + value.trim());
    }

    record Fixed(MonthDay from, MonthDay to) implements DateRule {
        public Fixed {
            Objects.requireNonNull(from);
            Objects.requireNonNull(to);
        }

        @Override
        public boolean matches(LocalDate date) {
            MonthDay md = MonthDay.from(date);
            if (!from.isAfter(to)) {
                return !md.isBefore(from) && !md.isAfter(to);
            }
            // wraps the year end, e.g. 12-31..01-01
            return !md.isBefore(from) || !md.isAfter(to);
        }

        @Override
        public int lengthInDays() {
            int start = from.atYear(2024).getDayOfYear();
            int end = to.atYear(2024).getDayOfYear();
            return end >= start ? end - start + 1 : 366 - start + end + 1;
        }
    }

    record NthWeekday(int month, int ordinal, DayOfWeek dayOfWeek, int daysBefore, int daysAfter)
            implements DateRule {
        public NthWeekday {
            if (month < 1 || month > 12) throw new IllegalArgumentException("month must be 1..12");
            if (ordinal == 0 || ordinal < -1 || ordinal > 5) throw new IllegalArgumentException("ordinal must be 1..5 or -1");
            Objects.requireNonNull(dayOfWeek);
        }

        public NthWeekday around(int before, int after) {
            return new NthWeekday(month, ordinal, dayOfWeek, before, after);
        }

        @Override
        public boolean matches(LocalDate date) {
            for (int yearOffset = -1; yearOffset <= 1; yearOffset++) {
                LocalDate anchor = anchor(date.getYear() + yearOffset);
                if (anchor == null) continue;
                if (!date.isBefore(anchor.minusDays(daysBefore)) && !date.isAfter(anchor.plusDays(daysAfter))) {
                    return true;
                }
            }
            return false;
        }

        LocalDate anchor(int year) {
            LocalDate first = LocalDate.of(year, month, 1);
            if (ordinal == -1) {
                return first.with(TemporalAdjusters.lastInMonth(dayOfWeek));
            }
            LocalDate d = first.with(TemporalAdjusters.dayOfWeekInMonth(ordinal, dayOfWeek));
            return d.getMonthValue() == month ? d : null;
        }

        @Override
        public int lengthInDays() {
            return daysBefore + daysAfter + 1;
        }
    }

    record Observed(MonthDay day, DayOfWeek ifFallsOn, int shiftDays) implements DateRule {
        public Observed {
            Objects.requireNonNull(day);
            Objects.requireNonNull(ifFallsOn);
        }

        @Override
        public boolean matches(LocalDate date) {
            for (int yearOffset = -1; yearOffset <= 1; yearOffset++) {
                if (date.equals(observedIn(date.getYear() + yearOffset))) return true;
            }
            return false;
        }

        LocalDate observedIn(int year) {
            if (!day.isValidYear(year)) return null;
            LocalDate d = day.atYear(year);
            return d.getDayOfWeek() == ifFallsOn ? d.plusDays(shiftDays) : d;
        }

        @Override
        public int lengthInDays() {
            return 1;
        }
    }
}
