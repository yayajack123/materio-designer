# Shared dashboard stat cards

Standardize the ten metric cards in Digital Product Dashboard and Teacher Dashboard, then expose the same status, period, and summary variants in Blocks > Stat Card. Preserve existing values and page interactions; large chart widgets and legacy core statistic components are outside scope.

Add `components/ui/UiStatCard.vue` because existing CardStatistics components require percentage-change props and lack period, supporting-value, and accent-layout contracts. Compose VCard/VCardText/VAvatar/VIcon into a component responsible for three metric layouts and consistent tokens, with domain formatting/state owned by callers. Props: label, value, variant, icon, semantic color, period, supportingText. No new dependency.

Use the spec/design.md metric contract: text-h4 values, body-1 medium labels, body-2 medium-emphasis supporting text, 20px padding, 6px corners, global border, semantic surface, zero elevation and 24px gutters. Remove obsolete dashboard card CSS and non-interactive hover movement. Preserve each dashboard's responsive column choices; Blocks examples stack below sm. This change introduces no new data requests, loading, error or mutation states; existing fixtures remain local.

Update design specification, component guide/index, component registry and template prompt. Run pnpm verify, production build, diff checks, then inspect both dashboards and Blocks in desktop/mobile and light/dark. Preserve unrelated working-tree edits.
