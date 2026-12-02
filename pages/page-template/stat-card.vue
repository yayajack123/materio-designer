<script setup lang="ts">
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import TemplatePrompt from '@/components/ui/TemplatePrompt.vue'
import UiStatCard from '@/components/ui/UiStatCard.vue'

definePageMeta({ sidebarRoute: 'page-template-stat-card' })
useHead({ title: 'Stat card' })

const statistics = [
  { title: 'New Project', value: '862', change: -18, subtitle: 'Yearly Project', color: 'primary', icon: 'project' },
  { title: 'Total Profit', value: '$25.6k', change: 42, subtitle: 'Weekly Profit', color: 'secondary', icon: 'profit-icon' },
  { title: 'Revenue', value: '$95.2k', change: 12, subtitle: 'Revenue Increase', color: 'success', icon: 'income' },
  { title: 'Logistics', value: '44.10k', change: 42, subtitle: 'Revenue Increase', color: 'error', icon: 'logistics' },
  { title: 'Reports', value: '268', change: -28, subtitle: 'System Bugs', color: 'warning', icon: 'reports' },
  { title: 'Transactions', value: '1.2k', change: 38, subtitle: 'Daily Transactions', color: 'info', icon: 'transactions' },
]
const charts = [
  { title: 'Total Revenue', value: '$35.4k', kind: 'revenue', summary: 'Revenue fluctuates before reaching its highest point.' },
  { title: 'Sessions', value: '4,350', kind: 'stacked', summary: 'Five periods compare sessions across two series.' },
  { title: 'Total Growth', value: '42.5k', kind: 'growth', summary: 'Growth trends upward across the period.' },
  { title: 'Total Sales', value: '135k', kind: 'sales', summary: '78% of the sales target reached.' },
  { title: 'Sessions', value: '2,856', kind: 'bars', summary: 'Five periods show varying session totals.' },
  { title: 'Total Profit', value: '$86.4k', kind: 'profit', summary: 'Profit fluctuates and finishes at its highest point.' },
]
const selected = ref<typeof statistics[number] | null>(null)
const detailOpen = ref(false)
const showDetails = (item: typeof statistics[number]) => { selected.value = item; detailOpen.value = true }
const stackedBars = [
  { upper: 32, lower: 19 }, { upper: 20, lower: 24 }, { upper: 48, lower: 19 },
  { upper: 31, lower: 12 }, { upper: 18, lower: 24 },
]
const sessionBars = [36, 68, 52, 41, 56]
const statusExamples = [
  { label: 'Waiting Payment', value: 20, icon: 'ri-bank-card-2-line', color: 'warning' },
  { label: 'In Process', value: 13, icon: 'ri-loader-2-line', color: 'info' },
  { label: 'Completed', value: 42, icon: 'ri-check-line', color: 'success' },
  { label: 'Cancelled', value: 27, icon: 'ri-close-line', color: 'error' },
] as const
const periodExamples = [
  { label: 'Parents updated', value: 12, period: 'This month', icon: 'ri-chat-3-line', color: 'primary' },
  { label: 'Students impacted', value: 8, period: 'This month', icon: 'ri-arrow-up-circle-line', color: 'info' },
  { label: 'Skill growth', value: 3, period: 'This month', icon: 'ri-lightbulb-line', color: 'warning' },
  { label: 'Projects submitted', value: 6, period: 'Ready to review', icon: 'ri-folder-check-line', color: 'success' },
] as const
</script>

<template>
  <section>
    <UiSectionHeader title="Stat card" description="Compact metrics and trends. All values shown are demo data.">
      <template #actions><TemplatePrompt template="statCard" /></template>
    </UiSectionHeader>

    <div class="stat-grid mb-6">
      <VCard v-for="item in statistics" :key="item.title" class="stat-card">
        <VCardText class="pa-5">
          <div class="d-flex align-start justify-space-between mb-5">
            <VAvatar :color="item.color" size="40" class="elevation-2">
              <img :src="`/images/stat-cards/${item.icon}.svg`" width="24" height="24" alt="">
            </VAvatar>
            <IconBtn :aria-label="`Actions for ${item.title}`" class="stat-menu">
              <VIcon icon="ri-more-2-line" size="24" />
              <VMenu activator="parent">
                <VList><VListItem title="View details" @click="showDetails(item)" /></VList>
              </VMenu>
            </IconBtn>
          </div>
          <h2 class="text-body-1 font-weight-medium mb-1">{{ item.title }}</h2>
          <div class="d-flex align-center flex-wrap gap-2 mb-1">
            <span class="text-h4 tabular-nums">{{ item.value }}</span>
            <span class="text-body-1" :class="item.change < 0 ? 'text-error' : 'text-success'">{{ item.change > 0 ? '+' : '' }}{{ item.change }}%</span>
          </div>
          <p class="text-body-2 text-medium-emphasis mb-0">{{ item.subtitle }}</p>
        </VCardText>
      </VCard>
    </div>

    <div class="stat-grid">
      <VCard v-for="(chart, index) in charts" :key="chart.kind" class="stat-card">
        <VCardText class="pa-5">
          <figure class="ma-0">
            <p class="text-h4 tabular-nums mb-4">{{ chart.value }}</p>
            <div class="stat-chart mb-4" role="img" :aria-label="chart.summary">
              <div v-if="chart.kind === 'stacked'" class="stat-bars stat-bars--stacked" aria-hidden="true">
                <div v-for="(bar, i) in stackedBars" :key="i" class="stat-stack">
                  <span class="stat-upper" :style="{ height: `${bar.upper}px` }" />
                  <span class="bg-error" :style="{ height: `${bar.lower}px` }" />
                </div>
              </div>
              <div v-else-if="chart.kind === 'bars'" class="stat-bars" aria-hidden="true">
                <div v-for="(height, i) in sessionBars" :key="i" class="stat-track">
                  <span :class="i === 0 || i === 2 ? 'bg-error' : 'bg-primary'" :style="{ height: `${height}px` }" />
                </div>
              </div>
              <div v-else-if="chart.kind === 'sales'" class="stat-gauge" aria-hidden="true">
                <img src="/images/stat-cards/sales-track.svg" width="128" height="63.6684" alt="">
                <img class="stat-gauge-progress" src="/images/stat-cards/sales-progress.svg" width="98.3408" height="63.6684" alt="">
                <span class="text-h5 text-medium-emphasis">78%</span>
              </div>
              <img v-else :src="`/images/stat-cards/${chart.kind}.svg`" alt="" class="stat-line" :class="`stat-line--${chart.kind}`">
            </div>
            <figcaption :id="`stat-chart-${index}`" class="text-body-1 font-weight-medium text-center">{{ chart.title }}</figcaption>
          </figure>
        </VCardText>
      </VCard>
    </div>

    <section class="mt-8" aria-labelledby="status-metrics-heading">
      <h2 id="status-metrics-heading" class="text-h5 mb-2">Status metric</h2>
      <p class="text-body-2 text-medium-emphasis mb-4">Order status cards from the Digital Product Dashboard.</p>
      <VRow><VCol v-for="item in statusExamples" :key="item.label" cols="12" sm="6" lg="3"><UiStatCard v-bind="item" variant="status" /></VCol></VRow>
    </section>
    <section class="mt-8" aria-labelledby="period-metrics-heading">
      <h2 id="period-metrics-heading" class="text-h5 mb-2">Period metric</h2>
      <p class="text-body-2 text-medium-emphasis mb-4">Period and activity summaries from the Teacher Dashboard.</p>
      <VRow><VCol v-for="item in periodExamples" :key="item.label" cols="12" sm="6" lg="3"><UiStatCard v-bind="item" variant="period" /></VCol></VRow>
    </section>
    <section class="mt-8" aria-labelledby="summary-metrics-heading">
      <h2 id="summary-metrics-heading" class="text-h5 mb-2">Summary metric</h2>
      <p class="text-body-2 text-medium-emphasis mb-4">Totals with a reporting period and optional supporting value.</p>
      <VRow>
        <VCol cols="12" sm="6"><UiStatCard label="Total Revenue" value="Rp 13,862,026" period="May 2025" supporting-text="NTD 25,980" /></VCol>
        <VCol cols="12" sm="6"><UiStatCard label="Total Orders" :value="200" period="Calculated in May 2025" /></VCol>
      </VRow>
    </section>

    <VDialog v-model="detailOpen" max-width="440" aria-labelledby="stat-detail-title">
      <VCard v-if="selected">
        <VCardTitle id="stat-detail-title">{{ selected.title }}</VCardTitle>
        <VCardText>
          <p class="text-h4 mb-2">{{ selected.value }}</p>
          <p class="text-body-1">{{ selected.change > 0 ? '+' : '' }}{{ selected.change }}% · {{ selected.subtitle }}</p>
          <p class="text-body-2 text-medium-emphasis mb-0">Sample metric for this block. No live data source is connected.</p>
        </VCardText>
        <VCardActions><VSpacer /><VBtn variant="text" @click="detailOpen = false">Close</VBtn></VCardActions>
      </VCard>
    </VDialog>
  </section>
</template>

<style scoped>
.stat-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 24px; }
.stat-card { min-inline-size: 0; }
.stat-menu { margin-block-start: -4px; margin-inline-end: -10px; }
.stat-chart { display: flex; align-items: center; justify-content: center; block-size: 80px; position: relative; }
.stat-line { flex-shrink: 0; }
.stat-line--revenue { position: relative; inset-block-start: 11px; }
.stat-bars { display: flex; justify-content: space-between; inline-size: 128px; block-size: 80px; }
.stat-track { position: relative; inline-size: 7px; block-size: 80px; border-radius: 500px; background: rgba(var(--v-theme-on-surface), 0.06); }
.stat-track span { position: absolute; inset-block-end: 0; inline-size: 100%; border-radius: inherit; }
.stat-stack { display: flex; flex-direction: column; justify-content: flex-end; gap: 8px; inline-size: 9px; }
.stat-stack span { flex-shrink: 0; border-radius: 500px; }
.stat-upper { background: rgb(var(--v-theme-on-surface)); }
.stat-gauge { position: relative; inline-size: 128px; block-size: 64px; }
.stat-gauge img { position: absolute; inset-block-start: 0; transform: scaleX(-1); }
.stat-gauge-progress { inset-inline-start: 0; }
.stat-gauge span { position: absolute; inset-block-end: 0; inline-size: 100%; text-align: center; }
@media (max-width: 1439px) { .stat-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 599px) { .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; } }
@media (max-width: 359px) { .stat-grid { grid-template-columns: minmax(0, 1fr); } }
</style>
