<script setup lang="ts">
import AppDateTimePicker from '@core/components/app-form-elements/AppDateTimePicker.vue'
import type { Attachment } from '@/types/attachment'
definePageMeta({ sidebarRoute: 'page-template-form' })
useHead({ title: 'Form template' })

type Language = 'English' | 'Indonesia' | 'Mandarin'
type Copy = { title: string; description: string }
const languages: Language[] = ['English', 'Indonesia', 'Mandarin']
const language = ref<Language>('Indonesia')
const dateTimeConfig = { enableTime: true, dateFormat: 'Y-m-d\\TH:i', time_24hr: true }
const initial = () => ({
  translations: {
    English: { title: '', description: '' },
    Indonesia: { title: 'Free Shipping on Orders Over NT$500 – Don’t Miss Out!', description: 'Minimum spend: NT$1,000\nDiscount: NT$200\nValid until: September 30, 2024\nApplicable on all categories except sale items' },
    Mandarin: { title: '', description: '' },
  } as Record<Language, Copy>,
  type: 'Discount', recipient: 'General customer', start: '', end: '', quota: 2, globalQuota: 200,
  useCode: true, code: '9012HA', minimum: 200, discountType: 'Percentage', nominal: 20, active: true,
})
const form = ref(initial())
const saved = ref(JSON.stringify(form.value))
const savedImages = ref<Attachment[]>([])
const attachments = ref<Attachment[]>([])
const imageErrors = ref<string[]>([])
const attachmentRef = ref<{ resetValidation: () => void } | null>(null)
const submitted = ref(false)
const feedback = ref('')
const snackbar = ref(false)
const discardDialog = ref(false)
const required = (value: unknown) => !!String(value ?? '').trim() || 'This field is required.'
const positive = (value: unknown) => Number(value) > 0 || 'Enter a number greater than zero.'
const dateOrder = () => !form.value.start || !form.value.end || form.value.end > form.value.start || 'End date must be after start date.'
const nominalRule = (value: unknown) => Number(value) > 0 && (form.value.discountType !== 'Percentage' || Number(value) <= 100) || (form.value.discountType === 'Percentage' ? 'Enter a value from 1 to 100.' : 'Enter a number greater than zero.')
const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)

async function save() {
  submitted.value = true
  const result = await formRef.value?.validate()
  if (!result?.valid || imageErrors.value.length) {
    feedback.value = 'Check the highlighted fields before saving.'
    snackbar.value = true
    return
  }
  saved.value = JSON.stringify(form.value)
  savedImages.value = [...attachments.value]
  feedback.value = 'Changes saved for this page session.'
  snackbar.value = true
}

function discard() {
  form.value = JSON.parse(saved.value)
  attachments.value = [...savedImages.value]
  attachmentRef.value?.resetValidation()
  imageErrors.value = []
  submitted.value = false
  discardDialog.value = false
  feedback.value = 'Changes discarded.'
  snackbar.value = true
}

</script>

<template>
  <section>
    <UiSectionHeader title="Create voucher" title-class="text-h4" description="Complete the form below to create a promotion." class="mb-6">
      <template #actions><div class="d-flex flex-wrap align-center gap-3"><TemplatePrompt template="form" /><VBtn variant="outlined" @click="discardDialog = true">Discard</VBtn><VBtn color="primary" prepend-icon="ri-check-line" @click="save">Save</VBtn></div></template>
    </UiSectionHeader>
    <VForm ref="formRef" :validate-on="submitted ? 'input' : 'submit'" @submit.prevent="save">
      <VRow>
        <VCol cols="12" md="8" class="d-flex flex-column gap-6">
          <VCard variant="outlined" class="form-card bg-surface pa-6">
            <div class="form-card-title"><VAvatar color="primary" variant="tonal" rounded size="32"><VIcon icon="ri-book-read-line" size="20" /></VAvatar><h2 class="text-h5">Basic information</h2></div>
            <VTabs v-model="language" class="v-tabs-bordered mb-6" aria-label="Content language"><VTab v-for="item in languages" :key="item" :value="item">{{ item }}</VTab></VTabs>
            <div class="d-flex flex-column gap-6"><VTextField v-model="form.translations[language].title" label="Title" :rules="[required]" /><VTextarea v-model="form.translations[language].description" label="Description" rows="4" /></div>
          </VCard>
          <VCard variant="outlined" class="form-card bg-surface pa-6">
            <div class="form-card-title"><VAvatar color="primary" variant="tonal" rounded size="32"><VIcon icon="ri-book-read-line" size="20" /></VAvatar><h2 class="text-h5">Detail information</h2></div>
            <div class="d-flex flex-column gap-6"><VSelect v-model="form.type" label="Type" :items="['Discount', 'Free shipping']" /><VSelect v-model="form.recipient" label="Role of promotion recipient" :items="['General customer', 'Member', 'All customers']" /><VRow><VCol cols="12" sm="6"><AppDateTimePicker v-model="form.start" label="Start date" placeholder="Select start date and time" :config="dateTimeConfig" :rules="[required]" /></VCol><VCol cols="12" sm="6"><AppDateTimePicker v-model="form.end" label="End date" placeholder="Select end date and time" :config="dateTimeConfig" :rules="[required, dateOrder]" /></VCol></VRow><VTextField v-model.number="form.quota" type="number" min="1" label="Quota / user" :rules="[positive]" /><VTextField v-model.number="form.globalQuota" type="number" min="1" label="Global quota" :rules="[positive]" /><div class="switch-box"><VSwitch v-model="form.useCode" label="Use voucher code" color="primary" hide-details /></div><VTextField v-if="form.useCode" v-model="form.code" label="Voucher code" :rules="[required]" /></div>
          </VCard>
          <VCard v-if="form.type === 'Discount'" variant="outlined" class="form-card bg-surface pa-6">
            <div class="form-card-title"><VAvatar color="primary" variant="tonal" rounded size="32"><VIcon icon="ri-ticket-2-line" size="20" /></VAvatar><h2 class="text-h5">Discount setting</h2></div>
            <div class="d-flex flex-column gap-6"><VTextField v-model.number="form.minimum" type="number" min="0" label="Minimum spend" prefix="NTD" :rules="[value => Number(value) >= 0 || 'Enter zero or a positive amount.']" /><VSelect v-model="form.discountType" label="Type" :items="['Percentage', 'Fixed amount']" /><VTextField v-model.number="form.nominal" type="number" min="1" label="Nominal" :suffix="form.discountType === 'Percentage' ? '%' : 'NTD'" :hint="form.discountType === 'Percentage' ? 'Enter between 1 and 100' : undefined" persistent-hint :rules="[nominalRule]" /></div>
          </VCard>
        </VCol>
        <VCol cols="12" md="4"><VCard variant="outlined" class="form-card bg-surface pa-6"><div class="form-card-title"><VAvatar color="primary" variant="tonal" rounded size="32"><VIcon icon="ri-settings-3-line" size="20" /></VAvatar><h2 class="text-h5">Settings</h2></div><div class="switch-box mb-6"><VSwitch v-model="form.active" label="Active" color="primary" hide-details /></div><UiAttachment ref="attachmentRef" v-model="attachments" label="Promotion image" kind="image" accept="image/jpeg,image/png" :max-file-size="500 * 1024" :aspect-ratio="2" hint="JPG or PNG, recommended ratio 2:1, maximum 500 KB." @errors="imageErrors = $event" /></VCard></VCol>
      </VRow>
    </VForm>
    <VDialog v-model="discardDialog" aria-labelledby="discard-form-title"><VCard><DialogCloseBtn @click="discardDialog = false" /><VCardTitle id="discard-form-title">Discard changes?</VCardTitle><VCardText>Restore the last saved version of this demo form?</VCardText><VCardActions><VBtn color="secondary" variant="outlined" @click="discardDialog = false">Cancel</VBtn><VBtn color="primary" @click="discard">Discard changes</VBtn></VCardActions></VCard></VDialog>
    <VSnackbar v-model="snackbar">{{ feedback }}</VSnackbar>
  </section>
</template>

<style scoped>
.form-card { border-radius: 12px; }
.form-card-title { display: flex; align-items: center; gap: 8px; margin-bottom: 24px; }
.switch-box { border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); border-radius: 6px; padding: 4px 16px; }
</style>
