<script setup lang="ts">
import { useTheme } from 'vuetify'

const props = withDefaults(defineProps<{
  code: string
  language?: 'vue' | 'ts' | 'js' | 'html' | 'css' | 'json' | 'bash' | 'text'
  displayMode?: 'standalone' | 'collapsed' | 'expanded' | 'inline'
  lineNumbers?: boolean
}>(), { language: 'vue', displayMode: 'standalone', lineNumbers: true })
const theme = useTheme()
const lines = computed(() => props.code.split(/\r?\n/))
const lineNumberWidth = computed(() => `${String(lines.value.length).length + 2}ch`)
const highlightedCode = ref('')
const copyStatus = ref('')
const copyFailed = ref(false)
const copied = computed(() => Boolean(copyStatus.value) && !copyFailed.value)
let highlightVersion = 0

watch([() => props.code, () => props.language, () => theme.current.value.dark], async ([code, language, dark]) => {
  const version = ++highlightVersion
  highlightedCode.value = ''
  copyStatus.value = ''
  try {
    const { codeToHtml } = await import('shiki')
    const html = await codeToHtml(code, { lang: language, theme: dark ? 'github-dark' : 'github-light' })
    if (version === highlightVersion) highlightedCode.value = html
  }
  catch {
    if (version === highlightVersion) highlightedCode.value = ''
  }
}, { immediate: true })

const copyCode = async () => {
  try {
    await navigator.clipboard.writeText(props.code)
    copyFailed.value = false
    copyStatus.value = 'Code copied.'
  }
  catch {
    copyFailed.value = true
    copyStatus.value = 'Copy failed. Select the code to copy it manually.'
  }
}
</script>

<template>
  <div
    class="code-block"
    :class="{ 'code-block--numbered': lineNumbers }"
    :data-display-mode="displayMode"
    :style="lineNumbers ? { '--line-number-width': lineNumberWidth } : undefined"
  >
    <div class="code-frame bg-background" :class="{ 'border rounded-lg': displayMode === 'standalone' }">
      <div v-if="displayMode !== 'collapsed'" class="code-header d-flex align-center justify-space-between gap-3 ps-4 pe-2" :class="{ 'border-b': displayMode === 'standalone' }">
        <span v-if="displayMode === 'standalone'" class="code-language text-medium-emphasis">{{ language }}</span>
        <VBtn
          class="code-copy"
          variant="text"
          color="on-surface"
          size="small"
          :icon="copied ? 'ri-check-line' : 'ri-file-copy-line'"
          aria-label="Copy code"
          :title="copied ? 'Copied' : 'Copy code'"
          @click="copyCode"
        />
      </div>
      <div
        class="code-content"
        dir="ltr"
        :tabindex="displayMode === 'collapsed' ? undefined : 0"
        :role="displayMode === 'collapsed' ? undefined : 'region'"
        :aria-label="displayMode === 'collapsed' ? undefined : `${language} code`"
        :inert="displayMode === 'collapsed'"
      >
        <!-- Shiki escapes source text before generating highlighted markup. -->
        <div v-if="highlightedCode" v-html="highlightedCode" />
        <pre v-else-if="lineNumbers"><code><template v-for="(line, index) in lines" :key="index"><span class="line">{{ line }}</span>{{ index < lines.length - 1 ? '\n' : '' }}</template></code></pre>
        <pre v-else><code>{{ code }}</code></pre>
      </div>
    </div>
    <p role="status" :class="copyFailed && copyStatus && displayMode !== 'collapsed' ? 'text-body-2 text-error mt-2 mb-0' : 'd-sr-only'">
      {{ copyStatus }}
    </p>
  </div>
</template>

<style scoped>
@font-face {
  font-family: 'Geist Mono';
  src: url('/fonts/geist-mono-latin-400.woff2') format('woff2');
  font-style: normal;
  font-weight: 400;
  font-display: swap;
}

.code-block {
  --code-font: 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  min-inline-size: 0;
}

.code-frame {
  position: relative;
  overflow: hidden;
}

.code-header {
  min-block-size: 44px;
  background-color: rgba(var(--v-theme-on-surface), 0.03);
}

.code-language {
  font: 13px/1.6 var(--code-font);
}

.code-copy {
  min-inline-size: 36px;
  min-block-size: 36px;
}

.code-content {
  max-block-size: 500px;
  overflow: auto;
}

[data-display-mode='collapsed'] .code-content {
  block-size: 108px;
  overflow: clip;
  mask-image: linear-gradient(to bottom, black 18%, transparent 96%);
}

[data-display-mode='expanded'] .code-content {
  max-block-size: 288px;
}

[data-display-mode]:not([data-display-mode='standalone']) .code-header {
  position: absolute;
  z-index: 1;
  inset-block-start: 12px;
  inset-inline-end: 16px;
  min-block-size: 0;
  padding: 0 !important;
  background: none;
}

[data-display-mode]:not([data-display-mode='standalone']) .code-copy {
  min-inline-size: 28px;
  min-block-size: 28px;
  inline-size: 28px;
  block-size: 28px;
  background-color: rgb(var(--v-theme-background));
}

.code-content:focus-visible,
.code-copy:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: -2px;
}

.code-content :deep(pre) {
  inline-size: max-content;
  min-inline-size: 100%;
  margin: 0;
  padding: 12px 16px;
  background: transparent !important;
  font: 13px/1.6 var(--code-font);
  white-space: pre;
}

.code-content :deep(code) {
  padding: 0;
  color: inherit;
  font: inherit;
}

[data-display-mode]:not([data-display-mode='standalone']) .code-content :deep(pre) {
  padding: 14px 16px;
  font: 14px/1.75 var(--code-font);
}

[data-display-mode='expanded'] .code-content :deep(pre) {
  padding-inline-end: 96px;
}

[data-display-mode='inline'] .code-content :deep(pre) {
  padding-inline-end: 56px;
}

.code-block--numbered:not([data-display-mode='standalone']) :deep(.line)::before {
  min-inline-size: 48px;
}

.code-block--numbered :deep(pre) {
  counter-reset: code-line;
}

.code-block--numbered :deep(.line)::before {
  display: inline-block;
  inline-size: var(--line-number-width);
  padding-inline-end: 2ch;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  text-align: end;
  user-select: none;
  counter-increment: code-line;
  content: counter(code-line) / '';
}
</style>
