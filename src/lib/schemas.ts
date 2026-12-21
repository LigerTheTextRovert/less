import { z } from "zod";

export const ThemeIdSchema = z.enum(["dark", "natural", "editorial", "deep"]);
export type ThemeId = z.infer<typeof ThemeIdSchema>;

export const DisplayPreferencesSchema = z.object({
  use24HourClock: z.boolean().default(true),
  showDate: z.boolean().default(true),
  showJalaliDate: z.boolean().default(true),
  hideStatusBar: z.boolean().default(false),
  textAlignment: z.enum(["left", "center"]).default("left"),
  sortFavoritesAlphabetically: z.boolean().default(false),
  theme: ThemeIdSchema.default("dark"),
});

export type DisplayPreferences = z.infer<typeof DisplayPreferencesSchema>;

export const RestrictionModeSchema = z.enum(["allowlisted", "limited", "blocked"]);
export type RestrictionMode = z.infer<typeof RestrictionModeSchema>;

export const AppRestrictionRuleSchema = z.object({
  packageName: z.string().min(1),
  mode: RestrictionModeSchema,
  dailyLimitMinutes: z.number().int().positive().max(1440).nullable(),
  warningMinutesBeforeLimit: z.number().int().nonnegative().max(120).default(5),
  updatedAt: z.number().int().nonnegative(),
});

export type AppRestrictionRule = z.infer<typeof AppRestrictionRuleSchema>;
