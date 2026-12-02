// Files in src/assets/programs/, matched by name from the program configs.
const assetUrls = import.meta.glob("../assets/programs/*", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>

export function resolveProgramAsset(file?: string): string | undefined {
  if (!file) return undefined
  return assetUrls[`../assets/programs/${file}`]
}
