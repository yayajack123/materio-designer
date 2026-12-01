<script setup lang="ts">
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-card' })
useHead({ title: 'Card' })

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const previewStatus = ref('Fill in the demo form or trigger an action to test card interactions.')
const reportScheduled = ref(false)
const eventSaved = ref(false)
const isLoading = ref(true)
const isDisabled = ref(true)

const cardVariants = ['outlined', 'elevated', 'flat', 'tonal'] as const
const previewVariant = ref<typeof cardVariants[number]>('outlined')
const previewShowActions = ref(true)
const previewLoading = ref(false)
const previewDisabled = ref(false)

const previewDirty = computed(() =>
  previewVariant.value !== 'outlined'
  || !previewShowActions.value
  || previewLoading.value
  || previewDisabled.value,
)

const resetPreview = () => {
  previewVariant.value = 'outlined'
  previewShowActions.value = true
  previewLoading.value = false
  previewDisabled.value = false
  previewStatus.value = 'Fill in the demo form or trigger an action to test card interactions.'
}

const handleLogin = () => {
  previewStatus.value = email.value.trim()
    ? `Demo login submitted for ${email.value.trim()}.`
    : 'Enter an email address to test the login card.'
}

const previewCode = computed(() => {
  const attrs = [
    'class="mx-auto"',
    'max-width="400"',
    `variant="${previewVariant.value}"`,
    previewVariant.value === 'elevated' ? ':elevation="2"' : ':elevation="0"',
    previewLoading.value ? 'loading' : '',
    previewDisabled.value ? 'disabled' : '',
  ].filter(Boolean)

  const actionsBlock = previewShowActions.value
    ? `\n\n  <VCardActions class="flex-column gap-2 px-4 pb-4">\n    <VBtn block variant="flat" color="primary" @click="handleLogin">Login</VBtn>\n    <VBtn block variant="outlined">Login with Google</VBtn>\n  </VCardActions>`
    : ''

  return `<VCard ${attrs.join(' ')}>\n  <VCardItem>\n    <VCardTitle>Login to your account</VCardTitle>\n    <VCardSubtitle>Enter your email below to login to your account</VCardSubtitle>\n    <template #append>\n      <VBtn variant="text" size="small">Sign Up</VBtn>\n    </template>\n  </VCardItem>\n\n  <VCardText class="d-flex flex-column gap-4 pt-2">\n    <VTextField v-model="email" label="Email" type="email" placeholder="m@example.com" />\n    <VTextField v-model="password" label="Password" type="password" />\n  </VCardText>${actionsBlock}\n</VCard>`
})

const api = [
  { name: 'variant / elevation', type: 'string / number', description: 'Surface treatment (elevated, flat, tonal, outlined) and elevation level.' },
  { name: 'VCardItem / VCardTitle / VCardSubtitle', type: 'components', description: 'Structured card header with optional prepend/append action slots.' },
  { name: 'VCardText / VCardActions', type: 'components', description: 'Body content container and footer action bar.' },
  { name: 'loading / disabled', type: 'boolean', description: 'Indicate pending async work or non-interactive card state.' },
]

const accessibility = [
  'Use a heading or VCardTitle level that fits the surrounding page hierarchy.',
  'Place card actions inside real VBtn or NuxtLink controls with clear, specific labels.',
  'Provide descriptive alt text on VImg cover media and keep contrast readable in light and dark themes.',
]
</script>

<template>
  <BaseComponentDoc
    title="Card"
    description="Group related content, forms, media, and actions inside a surface container."
    component-name="VCard"
    source="spec/design.md; @core/components/cards"
    overview="VCard uses the semantic surface color and pairs VCardItem, VCardText, and VCardActions to build authentication cards, compact summaries, and media cards."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    :preview-feedback="previewStatus"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <VCard
        class="w-100"
        :class="previewVariant === 'outlined' ? 'card-doc__bordered' : ''"
        max-width="400"
        :variant="previewVariant"
        :elevation="previewVariant === 'elevated' ? 2 : 0"
        :loading="previewLoading"
        :disabled="previewDisabled"
      >
          <VCardItem class="pb-2">
            <VCardTitle class="text-h5 font-weight-medium">
              Login to your account
            </VCardTitle>
            <VCardSubtitle class="text-wrap mt-1">
              Enter your email below to login to your account
            </VCardSubtitle>
            <template #append>
              <VBtn
                variant="text"
                color="secondary"
                size="small"
                @click="previewStatus = 'Switched to Sign Up flow (demo).'"
              >
                Sign Up
              </VBtn>
            </template>
          </VCardItem>

          <VCardText class="d-flex flex-column gap-4 pt-3">
            <VTextField
              v-model="email"
              label="Email"
              type="email"
              placeholder="m@example.com"
              autocomplete="email"
            />
            <div>
              <div class="d-flex justify-end mb-1">
                <VBtn
                  variant="text"
                  color="secondary"
                  size="x-small"
                  class="px-1"
                  @click="previewStatus = 'Password reset link requested (demo).'"
                >
                  Forgot your password?
                </VBtn>
              </div>
              <VTextField
                v-model="password"
                label="Password"
                :type="showPassword ? 'text' : 'password'"
                :append-inner-icon="showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                autocomplete="current-password"
                @click:append-inner="showPassword = !showPassword"
              />
            </div>
          </VCardText>

        <div v-if="previewShowActions" class="d-flex flex-column gap-3 px-6 pb-6 pt-0">
          <VBtn block variant="flat" color="primary" @click="handleLogin">
            Login
          </VBtn>
          <VBtn
            block
            variant="outlined"
            prepend-icon="ri-google-line"
            @click="previewStatus = 'Google OAuth triggered (demo).'"
          >
            Login with Google
          </VBtn>
        </div>
      </VCard>
    </template>
    <template #preview-controls>
      <VSelect v-model="previewVariant" label="Variant" :items="cardVariants" hide-details />
      <VSwitch v-model="previewShowActions" label="Show actions" hide-details />
      <VSwitch v-model="previewLoading" label="Loading" hide-details />
      <VSwitch v-model="previewDisabled" label="Disabled" hide-details />
    </template>

    <template #variants>
      <VRow>
        <!-- Small / Compact Card -->
        <VCol cols="12" md="4">
          <VCard class="card-doc__bordered h-100 d-flex flex-column" elevation="0">
            <VCardItem class="pa-4 pb-2">
              <VCardTitle class="text-body-1 font-weight-medium">
                Scheduled reports
              </VCardTitle>
              <VCardSubtitle class="text-caption mt-1">
                Weekly snapshots and metrics.
              </VCardSubtitle>
            </VCardItem>
            <VCardText class="pa-4 pt-1 text-body-2 text-medium-emphasis flex-grow-1">
              No more manual exports. Choose a schedule to send automated summaries directly to your team channels.
            </VCardText>
            <VCardActions class="pa-4 pt-0">
              <VBtn
                block
                size="small"
                :variant="reportScheduled ? 'tonal' : 'flat'"
                color="primary"
                @click="reportScheduled = !reportScheduled"
              >
                {{ reportScheduled ? 'Reports scheduled' : 'Set up reports' }}
              </VBtn>
            </VCardActions>
          </VCard>
        </VCol>

        <!-- Media / Image Card -->
        <VCol cols="12" md="4">
          <VCard class="card-doc__bordered h-100 d-flex flex-column overflow-hidden" elevation="0">
            <VImg
              src="/images/products/shirt.png"
              alt="Exfore Shirt seasonal release preview"
              height="140"
              cover
            />
            <VCardItem class="pb-2">
              <template #append>
                <VChip color="primary" variant="tonal" size="small">
                  Featured
                </VChip>
              </template>
              <VCardTitle class="text-body-1 font-weight-medium">
                Seasonal catalog drop
              </VCardTitle>
              <VCardSubtitle class="mt-1">
                Clothing · 4 variants ready
              </VCardSubtitle>
            </VCardItem>
            <VCardText class="pt-0 text-body-2 text-medium-emphasis flex-grow-1">
              Review pricing, stock on hand, and variant photos before publishing to the storefront.
            </VCardText>
            <VCardActions class="px-4 pb-4 pt-0">
              <VBtn
                block
                variant="outlined"
                size="small"
                @click="eventSaved = !eventSaved"
              >
                {{ eventSaved ? 'Saved to watchlist' : 'View release' }}
              </VBtn>
            </VCardActions>
          </VCard>
        </VCol>

        <!-- Tonal Summary Card -->
        <VCol cols="12" md="4">
          <VCard variant="tonal" color="primary" class="h-100 d-flex flex-column" elevation="0">
            <VCardItem>
              <VCardTitle class="text-body-1 font-weight-medium">
                Pro workspace plan
              </VCardTitle>
              <VCardSubtitle class="mt-1">
                Active · Renews Dec 30
              </VCardSubtitle>
            </VCardItem>
            <VCardText class="text-body-2 flex-grow-1">
              Includes unlimited product variants, team seats, and automated weekly analytics exports.
            </VCardText>
            <VCardActions class="px-4 pb-4 pt-0">
              <VBtn variant="flat" color="primary" size="small">
                Manage billing
              </VBtn>
            </VCardActions>
          </VCard>
        </VCol>
      </VRow>
    </template>

    <template #states>
      <VRow>
        <VCol cols="12" md="6">
          <VCard :loading="isLoading" class="card-doc__bordered" elevation="0">
            <VCardItem>
              <VCardTitle class="text-body-1 font-weight-medium">
                Syncing inventory
              </VCardTitle>
              <VCardSubtitle>
                {{ isLoading ? 'Fetching latest stock counts…' : 'Inventory up to date' }}
              </VCardSubtitle>
              <template #append>
                <VSwitch v-model="isLoading" hide-details density="compact" aria-label="Toggle loading state" />
              </template>
            </VCardItem>
            <VCardText class="text-body-2 text-medium-emphasis">
              Use the <code>loading</code> prop to show a top progress indicator while data inside the card refreshes.
            </VCardText>
          </VCard>
        </VCol>

        <VCol cols="12" md="6">
          <VCard :disabled="isDisabled" class="card-doc__bordered" elevation="0">
            <VCardItem>
              <VCardTitle class="text-body-1 font-weight-medium">
                Archived integration
              </VCardTitle>
              <VCardSubtitle>
                {{ isDisabled ? 'Disabled until reconnected' : 'Ready to configure' }}
              </VCardSubtitle>
              <template #append>
                <VSwitch v-model="isDisabled" hide-details density="compact" aria-label="Toggle disabled state" />
              </template>
            </VCardItem>
            <VCardText class="text-body-2 text-medium-emphasis">
              The <code>disabled</code> prop dims content and blocks pointer or keyboard interaction inside the card.
            </VCardText>
            <VCardActions class="px-4 pb-4 pt-0">
              <VBtn variant="outlined" size="small">
                Reconnect
              </VBtn>
            </VCardActions>
          </VCard>
        </VCol>
      </VRow>
    </template>
  </BaseComponentDoc>
</template>

<style scoped>
.card-doc__bordered {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 12px;
  background-color: rgb(var(--v-theme-surface));
}
</style>
