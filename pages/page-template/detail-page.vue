<script setup lang="ts">
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import { studentRecords } from '@/data/students'
import { avatarText } from '@core/utils/formatters'

definePageMeta({ sidebarRoute: 'page-template-detail-page' })
useHead({ title: 'Detail page template' })

const route = useRoute()
const router = useRouter()
const student = computed(() => studentRecords.find(item => item.id === (route.query.id ?? '1')))
type DetailTab = 'details' | 'session' | 'books'
const activeTab = computed<DetailTab>({
  get: () => route.query.tab === 'session' || route.query.tab === 'books' ? route.query.tab : 'details',
  set: tab => { void router.replace({ query: { ...route.query, tab } }) },
})
const tabs = [
  { value: 'details', title: 'Student details' },
  { value: 'session', title: 'Session' },
  { value: 'books', title: 'Books' },
]
const isReferenceStudent = computed(() => student.value?.id === '1')
const today = useState('detail-template-today', () => new Date().toISOString().slice(0, 10))
const age = computed(() => {
  const [year, month, day] = today.value.split('-').map(Number)
  return year - 2022 - (month === 1 && day < 28 ? 1 : 0)
})
const fields = computed(() => [
  { label: 'Username', value: student.value?.studentId, copy: true },
  { label: 'Branch', value: isReferenceStudent.value ? 'Philipine ASIA' : undefined },
  { label: 'Full name', value: student.value?.name },
  { label: 'Nickname', value: student.value?.name.split(' ')[0] },
  { label: 'Birthday', value: isReferenceStudent.value ? 'January 28, 2022' : undefined },
  { label: 'Age', value: isReferenceStudent.value ? `${age.value}` : undefined },
  { label: 'Gender', value: isReferenceStudent.value ? 'Male' : undefined },
  { label: 'Phone number', value: isReferenceStudent.value ? '08918298392' : undefined },
  { label: 'School', value: undefined },
])
const settings = computed(() => [
  { label: 'Country', value: isReferenceStudent.value ? 'Indonesia' : undefined },
  { label: 'Start date', value: isReferenceStudent.value ? 'Oct 11, 2023' : undefined },
  { label: 'Course', value: student.value?.course },
])
const copying = ref(false)
const snackbar = ref(false)
const feedback = ref('')
const feedbackColor = ref<'success' | 'error'>('success')
const copyUsername = async () => {
  if (!student.value || copying.value) return
  copying.value = true
  try {
    await navigator.clipboard.writeText(student.value.studentId)
    feedback.value = 'Username copied.'
    feedbackColor.value = 'success'
  }
  catch {
    feedback.value = 'Could not copy username. Select the username and copy it manually.'
    feedbackColor.value = 'error'
  }
  finally {
    copying.value = false
    snackbar.value = true
  }
}
</script>

<template>
  <section class="detail-template">
    <template v-if="student">
      <UiSectionHeader
        :back="{ name: 'page-template-crud-page' }"
        back-label="Back to CRUD page"
        class="mb-6"
      >
        <template #prepend>
          <VAvatar size="34" color="grey-50" class="detail-avatar" aria-hidden="true">
            <span class="text-body-2 text-high-emphasis">{{ avatarText(student.name).slice(0, 2) }}</span>
          </VAvatar>
        </template>

        <h1 class="text-h4 font-weight-medium text-high-emphasis mb-0">{{ student.name }}</h1>
        <p class="text-body-2 text-medium-emphasis mb-0">{{ isReferenceStudent ? '🇮🇩 Indonesia' : 'Country not available' }}</p>

        <template #actions>
          <TemplatePrompt template="detail" />
        </template>
      </UiSectionHeader>

      <VTabs v-model="activeTab" class="v-tabs-bordered mb-6" aria-label="Student information">
        <VTab v-for="tab in tabs" :id="`detail-tab-${tab.value}`" :key="tab.value" :value="tab.value" :aria-controls="`detail-panel-${tab.value}`">{{ tab.title }}</VTab>
      </VTabs>

      <VWindow v-model="activeTab" :touch="false">
        <VWindowItem id="detail-panel-details" value="details" role="tabpanel" aria-labelledby="detail-tab-details" :transition="false" :reverse-transition="false">
          <VRow>
            <VCol cols="12" md="8">
              <VCard variant="outlined" :elevation="0" class="detail-card bg-surface pa-6">
                <div class="d-flex align-center flex-wrap gap-3 mb-4">
                  <VAvatar color="primary" variant="tonal" rounded size="32" aria-hidden="true"><VIcon icon="ri-contacts-line" size="20" /></VAvatar>
                  <h2 class="text-h5 font-weight-medium text-high-emphasis flex-grow-1">Basic info</h2>
                </div>
                <dl class="detail-fields ms-md-11">
                  <div v-for="field in fields" :key="field.label" class="detail-row py-4 border-b">
                    <dt class="text-body-1 font-weight-medium text-high-emphasis">{{ field.label }}</dt>
                    <dd class="text-body-1 ms-0 detail-value" :class="field.value ? 'text-high-emphasis' : 'text-medium-emphasis'">{{ field.value || 'Not available' }}</dd>
                    <IconBtn v-if="field.copy" color="primary" aria-label="Copy username" :loading="copying" @click="copyUsername">
                      <VIcon icon="ri-checkbox-multiple-blank-line" size="20" aria-hidden="true" />
                      <VTooltip activator="parent" location="top">Copy username</VTooltip>
                    </IconBtn>
                  </div>
                </dl>
              </VCard>
            </VCol>
            <VCol cols="12" md="4">
              <VCard variant="outlined" :elevation="0" class="detail-card bg-surface pa-6">
                <h2 class="text-h5 font-weight-medium text-high-emphasis mb-5">Settings</h2>
                <dl class="d-flex flex-column gap-5">
                  <div>
                    <dt class="text-body-2 text-medium-emphasis mb-1">Student status</dt>
                    <dd class="ms-0"><VChip v-if="isReferenceStudent" color="success" variant="tonal" size="small" class="font-weight-medium">Active</VChip><span v-else class="text-body-1 text-medium-emphasis">Not available</span></dd>
                  </div>
                  <div v-for="field in settings" :key="field.label">
                    <dt class="text-body-2 text-medium-emphasis mb-1">{{ field.label }}</dt>
                    <dd class="text-body-1 ms-0 detail-value" :class="field.value ? 'text-high-emphasis' : 'text-medium-emphasis'">{{ field.value || 'Not available' }}</dd>
                  </div>
                </dl>
              </VCard>
            </VCol>
          </VRow>
        </VWindowItem>
        <VWindowItem v-for="tab in tabs.filter(item => item.value !== 'details')" :id="`detail-panel-${tab.value}`" :key="tab.value" :value="tab.value" role="tabpanel" :aria-labelledby="`detail-tab-${tab.value}`" :transition="false" :reverse-transition="false">
          <VCard variant="outlined" :elevation="0" class="detail-card bg-surface pa-6">
            <h2 class="text-h5 mb-2">{{ tab.title }}</h2>
            <p class="text-body-1 text-medium-emphasis mb-4">{{ tab.title }} data is not included in this detail page template.</p>
            <VBtn variant="outlined" @click="activeTab = 'details'">Back to student details</VBtn>
          </VCard>
        </VWindowItem>
      </VWindow>
    </template>
    <template v-else>
      <TemplatePrompt template="detail" />
      <h1 class="text-h4 mb-4">Student not found</h1>
      <VAlert type="warning" variant="tonal">No demo student matches this ID. Open the example student to preview the template.</VAlert>
      <VBtn class="mt-4" :to="{ name: 'page-template-detail-page', query: { id: '1', tab: 'details' } }">Open example student</VBtn>
    </template>
    <VSnackbar v-model="snackbar" :color="feedbackColor" :timeout="4000">
      {{ feedback }}
      <template #actions><VBtn variant="text" :color="feedbackColor === 'error' ? 'on-error' : 'on-success'" @click="snackbar = false">Close</VBtn></template>
    </VSnackbar>
  </section>
</template>

<style scoped>
.detail-card { border-radius: 12px; }
.detail-avatar { border: 1px solid rgba(var(--v-theme-on-surface), 0.08); }
.detail-row { display: grid; grid-template-columns: minmax(120px, 240px) minmax(0, 1fr) auto; gap: 16px; align-items: center; }
.detail-value { overflow-wrap: anywhere; }
@media (max-width: 599px) {
  .detail-row { grid-template-columns: minmax(0, 1fr) auto; gap: 4px 16px; }
  .detail-row dt { grid-column: 1 / -1; }
}
</style>
