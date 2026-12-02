# Chat content decision maker

## Goal and scope

Adapt Figma section `8689:26708` in Manga Cafe Web Admin into `/page-template/chat-content` and `/page-template/chat-content/[id]`, registered under UI Showcase > Booking Management as Chat Content Decision Maker. This is a session-only chatbot decision-tree editor, not a live customer messaging integration.

## Structure and reuse

Reuse UiSectionHeader, UiTableView, TemplatePrompt, VDialog/VCard/DialogCloseBtn, VForm/VTextField/VTextarea/VSelect, IconBtn/VMenu, and VSnackbar. Existing ChatMessageBubble and chat dialogs model live conversations, invoices, and products; they cannot express editable branching decisions. Add one domain board component to render successive 320px columns, active branches, opening messages, and action menus. Share typed decision-tree operations and session state in a composable. Use installed Remix icons matching the Figma icon names; no new dependency or decorative assets.

List: searchable topic name, derived direct subtopic count, last updated, delete/edit/detail actions, pagination, add/edit name dialog and named recursive-delete confirmation. User explicitly selected a horizontally scrollable table on mobile; no mobile cards. Use standard table typography and 20px horizontal/8px vertical shared cell padding without inner double padding.

Detail: title/back navigation, root topic heading, opening message per node, horizontal columns following selected Subtopic/End buttons, Back controls, and add/edit/delete menus. Subtopic creates a child question; Back is a terminal navigation button; End creates a terminal handoff message. End message explains text/image inquiry behavior in the intended application, without implying a connected service. Type conversion that removes descendants requires confirmation. Mutations update the root topic timestamp and derived counts; selected paths are reconciled after deletion/type changes. Invalid IDs show a recovery state.

## Tokens and interactions

Poppins text-h4 page/root titles, body-1 primary values, body-2 medium-emphasis metadata, semantic surface/background/on-surface, primary active tint, global border opacity, 6px board corners, 24px section spacing, 16px board row padding, 320px columns, and standard 560px forms/440px delete dialogs. Forms require trimmed names/messages with inline errors; cancel discards drafts. Mutations are synchronous local demo actions and use snackbar feedback; no simulated backend failures or artificial loading are needed. No new motion; normal Vuetify keyboard/focus behavior applies. Board scroll stays local and supports keyboard navigation. Empty search/tree/list states provide relevant next actions.

## Validation

Verify tree create/edit/delete/type conversion, derived counts, terminal behavior, deep paths, invalid IDs and canceled drafts with meaningful state tests. Run pnpm verify and production build, inspect desktop/mobile and light/dark, test search and detail navigation, form validation, and deletion confirmations. Preserve all unrelated working-tree changes.

Run state regression checks with `node --import tsx scripts/test-chat-decision.mjs`. Browser review covered desktop 1280×720 and mobile 390×844, light/dark, list search/clear/empty state, add content with required-name validation, four-level navigation, terminal message editing, adding a subtopic, destructive type-change confirmation/cancel, delete confirmation/cancel, and missing-record recovery. Preview edits were reset afterward. Installed local lint/manifest/audit and production build passed; the audit reported only existing advisories outside this feature. `pnpm verify` could not switch to the configured pnpm version because registry signature verification could not complete; no verification bypass was configured.
