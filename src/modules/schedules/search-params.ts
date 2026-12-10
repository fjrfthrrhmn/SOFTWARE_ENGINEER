import { parseAsString, parseAsStringLiteral } from "nuqs"

export const scheduleFiltersParsers = {
  q: parseAsString.withDefault(""),
  status: parseAsStringLiteral(["all", "aktif", "dibatalkan", "selesai"] as const).withDefault("all"),
  prodi: parseAsString.withDefault("all"),
  from: parseAsString.withDefault(""),
  to: parseAsString.withDefault(""),
  month: parseAsString.withDefault(""),
  date: parseAsString.withDefault(""),
}
