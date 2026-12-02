# Stat card block

Implement `/page-template/stat-card` under Blocks from Figma node `7976:123914`. Display six icon metrics and six chart metrics using local, explicitly labeled demo data.

Reuse `UiSectionHeader`, `TemplatePrompt`, `VCard`, `VCardText`, `VAvatar`, `IconBtn`, `VMenu`, and `VDialog`. The existing `CardStatisticsVertical` has no image slot or configurable menu; compose the same Vuetify primitives here to preserve the supplied icon assets and provide a working details action without changing existing consumers. No new reusable component or dependency is required.

Use `text-h4` metric values, `text-body-1` labels/change values, `text-body-2 text-medium-emphasis` supporting text, semantic surfaces and status colors, 20px card padding, and 24px desktop gutters. Grid: six desktop columns, three tablet, two mobile, one below 360px. Preserve local Figma chart and icon assets; static charts carry accessible summaries. Menu selection opens a detail dialog; all state is local. Loading/empty/error states do not apply to fixed showcase fixtures. No animation is introduced.

Update navigation, template prompts, and design documentation. Validate lint, manifest, design audit, build, asset existence, and light/dark desktop/mobile browser previews. Authentication may block the running development server; report unavailable checks explicitly.
