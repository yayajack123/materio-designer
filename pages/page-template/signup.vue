<script setup lang="ts">
import TemplatePrompt from '@/components/ui/TemplatePrompt.vue'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'

definePageMeta({ sidebarRoute: 'page-template-signup' })
useHead({ title: 'Signup template' })

type SignupVariant = 'signup-01' | 'signup-02' | 'signup-03' | 'signup-04' | 'signup-05'

const route = useRoute()
const router = useRouter()

const variants: { value: SignupVariant; label: string }[] = [
  { value: 'signup-01', label: 'Simple card' },
  { value: 'signup-02', label: 'Two-column split' },
  { value: 'signup-03', label: 'Muted card' },
  { value: 'signup-04', label: 'Split card with image' },
  { value: 'signup-05', label: 'Minimal email-only' },
]

const validVariants = new Set<string>(variants.map(item => item.value))

const activeVariant = computed<SignupVariant>({
  get: () => {
    const raw = String(route.query.variant || '')

    return validVariants.has(raw) ? (raw as SignupVariant) : 'signup-04'
  },
  set: value => {
    void router.replace({ query: { ...route.query, variant: value } })
  },
})

const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)

const fullName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const submitted = ref(false)
const isSubmitting = ref(false)
const authError = ref('')
const createdAccount = ref<{ name: string; email: string } | null>(null)

const snackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref<'success' | 'info' | 'error'>('success')

watch(activeVariant, () => {
  authError.value = ''
  submitted.value = false
})

const showFeedback = (message: string, color: 'success' | 'info' | 'error' = 'success') => {
  snackbarMessage.value = message
  snackbarColor.value = color
  snackbar.value = true
}

const requiredRule = (value: unknown) => Boolean(String(value ?? '').trim()) || 'This field is required.'
const nameRule = (value: unknown) => String(value ?? '').trim().length >= 2 || 'Enter at least 2 characters.'
const emailRule = (value: unknown) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value ?? '').trim()) || 'Enter a valid email address.'
const passwordRule = (value: unknown) => String(value ?? '').length >= 8 || 'Password must be at least 8 characters.'
const confirmPasswordRule = (value: unknown) => String(value ?? '') === password.value || 'Passwords do not match.'

const submitSignup = async () => {
  submitted.value = true
  authError.value = ''

  const result = await formRef.value?.validate()
  if (!result?.valid)
    return

  isSubmitting.value = true
  window.setTimeout(() => {
    isSubmitting.value = false
    const normalizedEmail = email.value.trim().toLowerCase()
    if (normalizedEmail === 'taken@example.com' || normalizedEmail === 'error@example.com') {
      authError.value = 'An account with this email already exists. Try another valid email to preview the created state.'

      return
    }
    createdAccount.value = {
      name: fullName.value.trim(),
      email: email.value.trim(),
    }
    showFeedback(
      activeVariant.value === 'signup-05'
        ? `Demo verification link sent to ${createdAccount.value.email}.`
        : `Account created for ${createdAccount.value.email} in this local demo.`,
    )
  }, 300)
}

const resetDemo = () => {
  createdAccount.value = null
  password.value = ''
  confirmPassword.value = ''
  submitted.value = false
  authError.value = ''
  showFeedback('Demo registration reset.', 'info')
}

const handleSocialSignup = (provider: string) => {
  showFeedback(`${provider} sign-up is a demo action. Connect an auth provider in production.`, 'info')
}

const socialProviders = [
  { name: 'Apple', icon: 'ri-apple-fill' },
  { name: 'Google', icon: 'ri-google-fill' },
  { name: 'GitHub', icon: 'ri-github-fill' },
]
</script>

<template>
  <section class="signup-template-page">
    <UiSectionHeader
      title="Signup"
      description="Five registration layouts adapted from shadcn/ui signup-01 to signup-05 using Materio design tokens."
      class="mb-6"
    >
      <template #actions>
        <TemplatePrompt template="signup" />
      </template>
    </UiSectionHeader>

    <VTabs
      v-model="activeVariant"
      class="v-tabs-bordered mb-6"
      aria-label="Signup layout variants"
    >
      <VTab
        v-for="item in variants"
        :key="item.value"
        :value="item.value"
      >
        {{ item.label }}
      </VTab>
    </VTabs>

    <!-- Signup 01: Simple Centered Card -->
    <div
      v-if="activeVariant === 'signup-01'"
      class="signup-stage bg-background border pa-4 pa-sm-8 pa-md-12"
    >
      <div class="signup-shell-sm mx-auto">
        <VCard
          variant="outlined"
          :elevation="0"
          class="signup-card bg-surface pa-6 pa-sm-8"
        >
          <div class="mb-6">
            <h2 class="text-h5 font-weight-semibold text-high-emphasis mb-1">
              Create an account
            </h2>
            <p class="text-body-2 text-medium-emphasis mb-0">
              Enter your information below to create your account
            </p>
          </div>

          <VAlert
            v-if="authError"
            type="error"
            variant="tonal"
            density="comfortable"
            class="mb-5"
          >
            {{ authError }}
          </VAlert>

          <div
            v-if="createdAccount"
            class="border rounded-lg pa-6 text-center"
          >
            <VAvatar
              color="success"
              variant="tonal"
              size="44"
              class="mb-3"
              aria-hidden="true"
            >
              <VIcon
                icon="ri-checkbox-circle-line"
                size="24"
              />
            </VAvatar>
            <h3 class="text-h6 font-weight-medium text-high-emphasis mb-1">
              Account created (Demo)
            </h3>
            <p class="text-body-2 text-medium-emphasis mb-5">
              Registered
              <strong
                v-if="createdAccount.name"
                class="text-high-emphasis"
              >{{ createdAccount.name }}</strong>
              <span v-if="createdAccount.name"> (</span><strong class="text-high-emphasis">{{ createdAccount.email }}</strong><span v-if="createdAccount.name">)</span>.
            </p>
            <VBtn
              variant="outlined"
              block
              @click="resetDemo"
            >
              Create another account
            </VBtn>
          </div>

          <VForm
            v-else
            ref="formRef"
            :validate-on="submitted ? 'input' : 'submit'"
            @submit.prevent="submitSignup"
          >
            <div class="d-flex flex-column gap-4">
              <VTextField
                v-model="fullName"
                label="Full name"
                type="text"
                placeholder="John Doe"
                autocomplete="name"
                :rules="[requiredRule, nameRule]"
              />

              <VTextField
                v-model="email"
                label="Email"
                type="email"
                placeholder="m@example.com"
                autocomplete="email"
                hint="We'll use this to contact you. We will not share your email."
                persistent-hint
                :rules="[requiredRule, emailRule]"
              />

              <VTextField
                v-model="password"
                label="Password"
                placeholder="Create a password"
                autocomplete="new-password"
                hint="Must be at least 8 characters long."
                persistent-hint
                :type="showPassword ? 'text' : 'password'"
                :append-inner-icon="showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                :rules="[requiredRule, passwordRule]"
                @click:append-inner="showPassword = !showPassword"
              />

              <VTextField
                v-model="confirmPassword"
                label="Confirm password"
                placeholder="Confirm your password"
                autocomplete="new-password"
                hint="Please confirm your password."
                persistent-hint
                :type="showConfirmPassword ? 'text' : 'password'"
                :append-inner-icon="showConfirmPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                :rules="[requiredRule, confirmPasswordRule]"
                @click:append-inner="showConfirmPassword = !showConfirmPassword"
              />

              <div class="d-flex flex-column gap-3 mt-1">
                <VBtn
                  color="primary"
                  type="submit"
                  block
                  :loading="isSubmitting"
                >
                  Create account
                </VBtn>
                <VBtn
                  variant="outlined"
                  color="secondary"
                  block
                  prepend-icon="ri-google-fill"
                  @click="handleSocialSignup('Google')"
                >
                  Sign up with Google
                </VBtn>
              </div>
            </div>

            <p class="text-body-2 text-medium-emphasis text-center mt-5 mb-0">
              Already have an account?
              <VBtn
                :to="{ name: 'page-template-login' }"
                variant="text"
                size="small"
                color="primary"
                class="px-1 signin-btn"
              >
                Sign in
              </VBtn>
            </p>
          </VForm>
        </VCard>
      </div>
    </div>

    <!-- Signup 02: Full-Height Two-Column Split with Cover Image -->
    <div
      v-else-if="activeVariant === 'signup-02'"
      class="signup-stage signup-stage--flush bg-surface border overflow-hidden"
    >
      <VRow
        no-gutters
        class="w-100 h-100"
      >
        <VCol
          cols="12"
          md="6"
          class="pa-6 pa-sm-8 pa-md-10 d-flex flex-column"
        >
          <div class="d-flex align-center gap-2 mb-8">
            <VAvatar
              color="primary"
              rounded="lg"
              size="28"
              aria-hidden="true"
            >
              <VIcon
                icon="ri-layout-4-line"
                size="16"
              />
            </VAvatar>
            <span class="text-body-1 font-weight-semibold text-high-emphasis">Materio Inc.</span>
          </div>

          <div class="signup-shell-xs mx-auto my-auto w-100">
            <div class="text-center mb-6">
              <h2 class="text-h4 font-weight-semibold text-high-emphasis mb-1">
                Create your account
              </h2>
              <p class="text-body-2 text-medium-emphasis mb-0">
                Fill in the form below to create your account
              </p>
            </div>

            <VAlert
              v-if="authError"
              type="error"
              variant="tonal"
              density="comfortable"
              class="mb-5"
            >
              {{ authError }}
            </VAlert>

            <div
              v-if="createdAccount"
              class="border rounded-lg pa-6 text-center"
            >
              <VAvatar
                color="success"
                variant="tonal"
                size="44"
                class="mb-3"
                aria-hidden="true"
              >
                <VIcon
                  icon="ri-checkbox-circle-line"
                  size="24"
                />
              </VAvatar>
              <h3 class="text-h6 font-weight-medium text-high-emphasis mb-1">
                Account created (Demo)
              </h3>
              <p class="text-body-2 text-medium-emphasis mb-5">
                Registered
                <strong
                  v-if="createdAccount.name"
                  class="text-high-emphasis"
                >{{ createdAccount.name }}</strong>
                <span v-if="createdAccount.name"> (</span><strong class="text-high-emphasis">{{ createdAccount.email }}</strong><span v-if="createdAccount.name">)</span>.
              </p>
              <VBtn
                variant="outlined"
                block
                @click="resetDemo"
              >
                Create another account
              </VBtn>
            </div>

            <VForm
              v-else
              ref="formRef"
              :validate-on="submitted ? 'input' : 'submit'"
              @submit.prevent="submitSignup"
            >
              <div class="d-flex flex-column gap-4">
                <VTextField
                  v-model="fullName"
                  label="Full name"
                  type="text"
                  placeholder="John Doe"
                  autocomplete="name"
                  :rules="[requiredRule, nameRule]"
                />

                <VTextField
                  v-model="email"
                  label="Email"
                  type="email"
                  placeholder="m@example.com"
                  autocomplete="email"
                  hint="We'll use this to contact you. We will not share your email."
                  persistent-hint
                  :rules="[requiredRule, emailRule]"
                />

                <VTextField
                  v-model="password"
                  label="Password"
                  placeholder="Create a password"
                  autocomplete="new-password"
                  hint="Must be at least 8 characters long."
                  persistent-hint
                  :type="showPassword ? 'text' : 'password'"
                  :append-inner-icon="showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                  :rules="[requiredRule, passwordRule]"
                  @click:append-inner="showPassword = !showPassword"
                />

                <VTextField
                  v-model="confirmPassword"
                  label="Confirm password"
                  placeholder="Confirm your password"
                  autocomplete="new-password"
                  hint="Please confirm your password."
                  persistent-hint
                  :type="showConfirmPassword ? 'text' : 'password'"
                  :append-inner-icon="showConfirmPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                  :rules="[requiredRule, confirmPasswordRule]"
                  @click:append-inner="showConfirmPassword = !showConfirmPassword"
                />

                <VBtn
                  color="primary"
                  type="submit"
                  block
                  class="mt-1"
                  :loading="isSubmitting"
                >
                  Create account
                </VBtn>
              </div>

              <div class="divider-label my-6">
                <VDivider />
                <span class="text-caption text-medium-emphasis text-no-wrap px-3">
                  Or continue with
                </span>
                <VDivider />
              </div>

              <VBtn
                variant="outlined"
                color="secondary"
                block
                prepend-icon="ri-github-fill"
                class="mb-5"
                @click="handleSocialSignup('GitHub')"
              >
                Sign up with GitHub
              </VBtn>

              <p class="text-body-2 text-medium-emphasis text-center mb-0">
                Already have an account?
                <VBtn
                  :to="{ name: 'page-template-login' }"
                  variant="text"
                  size="small"
                  color="primary"
                  class="px-1 signin-btn"
                >
                  Sign in
                </VBtn>
              </p>
            </VForm>
          </div>
        </VCol>

        <VCol
          cols="12"
          md="6"
          class="d-none d-md-flex signup-media-col position-relative"
        >
          <VImg
            src="/images/news/editorial.png"
            alt="Team collaborating around a planning board in a bright workspace"
            cover
            class="signup-cover-img h-100 w-100"
          />
        </VCol>
      </VRow>
    </div>

    <!-- Signup 03: Muted Background + Brand + Centered Card -->
    <div
      v-else-if="activeVariant === 'signup-03'"
      class="signup-stage bg-background border pa-4 pa-sm-8 pa-md-12"
    >
      <div class="signup-shell-sm mx-auto">
        <div class="d-flex align-center justify-center gap-2 mb-6">
          <VAvatar
            color="primary"
            rounded="lg"
            size="28"
            aria-hidden="true"
          >
            <VIcon
              icon="ri-layout-4-line"
              size="16"
            />
          </VAvatar>
          <span class="text-body-1 font-weight-semibold text-high-emphasis">Materio Inc.</span>
        </div>

        <VCard
          variant="outlined"
          :elevation="0"
          class="signup-card bg-surface pa-6 pa-sm-8"
        >
          <div class="text-center mb-6">
            <h2 class="text-h5 font-weight-semibold text-high-emphasis mb-1">
              Create your account
            </h2>
            <p class="text-body-2 text-medium-emphasis mb-0">
              Enter your email below to create your account
            </p>
          </div>

          <VAlert
            v-if="authError"
            type="error"
            variant="tonal"
            density="comfortable"
            class="mb-5"
          >
            {{ authError }}
          </VAlert>

          <div
            v-if="createdAccount"
            class="border rounded-lg pa-6 text-center"
          >
            <VAvatar
              color="success"
              variant="tonal"
              size="44"
              class="mb-3"
              aria-hidden="true"
            >
              <VIcon
                icon="ri-checkbox-circle-line"
                size="24"
              />
            </VAvatar>
            <h3 class="text-h6 font-weight-medium text-high-emphasis mb-1">
              Account created (Demo)
            </h3>
            <p class="text-body-2 text-medium-emphasis mb-5">
              Registered
              <strong
                v-if="createdAccount.name"
                class="text-high-emphasis"
              >{{ createdAccount.name }}</strong>
              <span v-if="createdAccount.name"> (</span><strong class="text-high-emphasis">{{ createdAccount.email }}</strong><span v-if="createdAccount.name">)</span>.
            </p>
            <VBtn
              variant="outlined"
              block
              @click="resetDemo"
            >
              Create another account
            </VBtn>
          </div>

          <VForm
            v-else
            ref="formRef"
            :validate-on="submitted ? 'input' : 'submit'"
            @submit.prevent="submitSignup"
          >
            <div class="d-flex flex-column gap-4">
              <VTextField
                v-model="fullName"
                label="Full name"
                type="text"
                placeholder="John Doe"
                autocomplete="name"
                :rules="[requiredRule, nameRule]"
              />

              <VTextField
                v-model="email"
                label="Email"
                type="email"
                placeholder="m@example.com"
                autocomplete="email"
                :rules="[requiredRule, emailRule]"
              />

              <div>
                <div class="password-grid">
                  <VTextField
                    v-model="password"
                    label="Password"
                    placeholder="Password"
                    autocomplete="new-password"
                    :type="showPassword ? 'text' : 'password'"
                    :append-inner-icon="showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                    :rules="[requiredRule, passwordRule]"
                    @click:append-inner="showPassword = !showPassword"
                  />

                  <VTextField
                    v-model="confirmPassword"
                    label="Confirm password"
                    placeholder="Confirm"
                    autocomplete="new-password"
                    :type="showConfirmPassword ? 'text' : 'password'"
                    :append-inner-icon="showConfirmPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                    :rules="[requiredRule, confirmPasswordRule]"
                    @click:append-inner="showConfirmPassword = !showConfirmPassword"
                  />
                </div>
                <p class="text-caption text-medium-emphasis mt-1 mb-0">
                  Must be at least 8 characters long.
                </p>
              </div>

              <VBtn
                color="primary"
                type="submit"
                block
                class="mt-1"
                :loading="isSubmitting"
              >
                Create account
              </VBtn>
            </div>

            <p class="text-body-2 text-medium-emphasis text-center mt-5 mb-0">
              Already have an account?
              <VBtn
                :to="{ name: 'page-template-login' }"
                variant="text"
                size="small"
                color="primary"
                class="px-1 signin-btn"
              >
                Sign in
              </VBtn>
            </p>
          </VForm>
        </VCard>

        <p class="text-caption text-medium-emphasis text-center mt-5 mb-0">
          By clicking continue, you agree to our
          <a
            href="#terms"
            class="legal-link text-medium-emphasis"
            @click.prevent="showFeedback('Terms of Service link is a local demo placeholder.', 'info')"
          >Terms of Service</a>
          and
          <a
            href="#privacy"
            class="legal-link text-medium-emphasis"
            @click.prevent="showFeedback('Privacy Policy link is a local demo placeholder.', 'info')"
          >Privacy Policy</a>.
        </p>
      </div>
    </div>

    <!-- Signup 04: Centered Split Card with Form & Cover Image -->
    <div
      v-else-if="activeVariant === 'signup-04'"
      class="signup-stage bg-background border pa-4 pa-sm-8 pa-md-12"
    >
      <div class="signup-shell mx-auto">
        <VCard
          variant="outlined"
          :elevation="0"
          class="signup-card bg-surface overflow-hidden"
        >
          <VRow no-gutters>
            <VCol
              cols="12"
              md="6"
              class="pa-6 pa-sm-8 pa-md-10 d-flex flex-column justify-center"
            >
              <div class="text-center mb-6">
                <h2 class="text-h4 font-weight-semibold text-high-emphasis mb-1">
                  Create your account
                </h2>
                <p class="text-body-2 text-medium-emphasis mb-0">
                  Enter your email below to create your account
                </p>
              </div>

              <VAlert
                v-if="authError"
                type="error"
                variant="tonal"
                density="comfortable"
                class="mb-5"
              >
                {{ authError }}
              </VAlert>

              <div
                v-if="createdAccount"
                class="border rounded-lg pa-6 text-center"
              >
                <VAvatar
                  color="success"
                  variant="tonal"
                  size="48"
                  class="mb-3"
                  aria-hidden="true"
                >
                  <VIcon
                    icon="ri-checkbox-circle-line"
                    size="26"
                  />
                </VAvatar>
                <h3 class="text-h5 font-weight-medium text-high-emphasis mb-1">
                  Account created (Demo)
                </h3>
                <p class="text-body-2 text-medium-emphasis mb-5">
                  Registered locally as <strong class="text-high-emphasis">{{ createdAccount.email }}</strong>.
                </p>
                <VBtn
                  variant="outlined"
                  block
                  @click="resetDemo"
                >
                  Create another account
                </VBtn>
              </div>

              <VForm
                v-else
                ref="formRef"
                :validate-on="submitted ? 'input' : 'submit'"
                @submit.prevent="submitSignup"
              >
                <div class="d-flex flex-column gap-4">
                  <VTextField
                    v-model="email"
                    label="Email"
                    type="email"
                    placeholder="m@example.com"
                    autocomplete="email"
                    hint="We'll use this to contact you. We will not share your email."
                    persistent-hint
                    :rules="[requiredRule, emailRule]"
                  />

                  <div>
                    <div class="password-grid">
                      <VTextField
                        v-model="password"
                        label="Password"
                        placeholder="Password"
                        autocomplete="new-password"
                        :type="showPassword ? 'text' : 'password'"
                        :append-inner-icon="showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                        :rules="[requiredRule, passwordRule]"
                        @click:append-inner="showPassword = !showPassword"
                      />

                      <VTextField
                        v-model="confirmPassword"
                        label="Confirm password"
                        placeholder="Confirm"
                        autocomplete="new-password"
                        :type="showConfirmPassword ? 'text' : 'password'"
                        :append-inner-icon="showConfirmPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                        :rules="[requiredRule, confirmPasswordRule]"
                        @click:append-inner="showConfirmPassword = !showConfirmPassword"
                      />
                    </div>
                    <p class="text-caption text-medium-emphasis mt-1 mb-0">
                      Must be at least 8 characters long.
                    </p>
                  </div>

                  <VBtn
                    color="primary"
                    type="submit"
                    block
                    class="mt-1"
                    :loading="isSubmitting"
                  >
                    Create account
                  </VBtn>
                </div>

                <div class="divider-label my-6">
                  <VDivider />
                  <span class="text-caption text-medium-emphasis text-no-wrap px-3">
                    Or continue with
                  </span>
                  <VDivider />
                </div>

                <div class="social-grid mb-6">
                  <VBtn
                    v-for="provider in socialProviders"
                    :key="provider.name"
                    variant="outlined"
                    color="secondary"
                    block
                    :aria-label="`Sign up with ${provider.name}`"
                    @click="handleSocialSignup(provider.name)"
                  >
                    <VIcon
                      :icon="provider.icon"
                      size="20"
                      aria-hidden="true"
                    />
                    <VTooltip
                      activator="parent"
                      location="top"
                    >
                      Sign up with {{ provider.name }}
                    </VTooltip>
                  </VBtn>
                </div>

                <p class="text-body-2 text-medium-emphasis text-center mb-0">
                  Already have an account?
                  <VBtn
                    :to="{ name: 'page-template-login' }"
                    variant="text"
                    size="small"
                    color="primary"
                    class="px-1 signin-btn"
                  >
                    Sign in
                  </VBtn>
                </p>
              </VForm>
            </VCol>

            <VCol
              cols="12"
              md="6"
              class="d-none d-md-flex signup-media-col position-relative"
            >
              <VImg
                src="/images/news/editorial.png"
                alt="Team collaborating around a planning board in a bright workspace"
                cover
                class="signup-cover-img h-100 w-100"
              />
            </VCol>
          </VRow>
        </VCard>

        <p class="text-caption text-medium-emphasis text-center mt-5 mb-0">
          By clicking continue, you agree to our
          <a
            href="#terms"
            class="legal-link text-medium-emphasis"
            @click.prevent="showFeedback('Terms of Service link is a local demo placeholder.', 'info')"
          >Terms of Service</a>
          and
          <a
            href="#privacy"
            class="legal-link text-medium-emphasis"
            @click.prevent="showFeedback('Privacy Policy link is a local demo placeholder.', 'info')"
          >Privacy Policy</a>.
        </p>
      </div>
    </div>

    <!-- Signup 05: Minimal Email-Only / Passwordless -->
    <div
      v-else
      class="signup-stage bg-surface border pa-6 pa-sm-8 pa-md-12"
    >
      <div class="signup-shell-xs mx-auto w-100">
        <div class="d-flex flex-column align-center text-center mb-6">
          <VAvatar
            color="primary"
            variant="tonal"
            rounded="lg"
            size="40"
            class="mb-3"
            aria-hidden="true"
          >
            <VIcon
              icon="ri-layout-4-line"
              size="22"
            />
          </VAvatar>
          <h2 class="text-h5 font-weight-semibold text-high-emphasis mb-1">
            Welcome to Materio Inc.
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-0">
            Already have an account?
            <VBtn
              :to="{ name: 'page-template-login' }"
              variant="text"
              size="small"
              color="primary"
              class="px-1 signin-btn"
            >
              Sign in
            </VBtn>
          </p>
        </div>

        <VAlert
          v-if="authError"
          type="error"
          variant="tonal"
          density="comfortable"
          class="mb-5"
        >
          {{ authError }}
        </VAlert>

        <div
          v-if="createdAccount"
          class="border rounded-lg pa-6 text-center"
        >
          <VAvatar
            color="success"
            variant="tonal"
            size="44"
            class="mb-3"
            aria-hidden="true"
          >
            <VIcon
              icon="ri-mail-check-line"
              size="24"
            />
          </VAvatar>
          <h3 class="text-h6 font-weight-medium text-high-emphasis mb-1">
            Check your inbox (Demo)
          </h3>
          <p class="text-body-2 text-medium-emphasis mb-5">
            Simulated verification link sent to <strong class="text-high-emphasis">{{ createdAccount.email }}</strong>.
          </p>
          <VBtn
            variant="outlined"
            block
            @click="resetDemo"
          >
            Use another email
          </VBtn>
        </div>

        <VForm
          v-else
          ref="formRef"
          :validate-on="submitted ? 'input' : 'submit'"
          @submit.prevent="submitSignup"
        >
          <div class="d-flex flex-column gap-5">
            <VTextField
              v-model="email"
              label="Email"
              type="email"
              placeholder="m@example.com"
              autocomplete="email"
              :rules="[requiredRule, emailRule]"
            />

            <VBtn
              color="primary"
              type="submit"
              block
              :loading="isSubmitting"
            >
              Create account
            </VBtn>
          </div>

          <div class="divider-label my-6">
            <VDivider />
            <span class="text-caption text-medium-emphasis text-no-wrap px-3">
              Or
            </span>
            <VDivider />
          </div>

          <div class="social-grid-2 mb-6">
            <VBtn
              variant="outlined"
              color="secondary"
              block
              prepend-icon="ri-apple-fill"
              @click="handleSocialSignup('Apple')"
            >
              Apple
            </VBtn>
            <VBtn
              variant="outlined"
              color="secondary"
              block
              prepend-icon="ri-google-fill"
              @click="handleSocialSignup('Google')"
            >
              Google
            </VBtn>
          </div>
        </VForm>

        <p class="text-caption text-medium-emphasis text-center mb-0">
          By clicking continue, you agree to our
          <a
            href="#terms"
            class="legal-link text-medium-emphasis"
            @click.prevent="showFeedback('Terms of Service link is a local demo placeholder.', 'info')"
          >Terms of Service</a>
          and
          <a
            href="#privacy"
            class="legal-link text-medium-emphasis"
            @click.prevent="showFeedback('Privacy Policy link is a local demo placeholder.', 'info')"
          >Privacy Policy</a>.
        </p>
      </div>
    </div>

    <VSnackbar
      v-model="snackbar"
      :color="snackbarColor"
      :timeout="3500"
    >
      {{ snackbarMessage }}
      <template #actions>
        <VBtn
          variant="text"
          color="white"
          @click="snackbar = false"
        >
          Close
        </VBtn>
      </template>
    </VSnackbar>
  </section>
</template>

<style scoped>
.signup-stage {
  min-block-size: 620px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.signup-stage--flush {
  align-items: stretch;
}

.signup-shell {
  inline-size: 100%;
  max-inline-size: 860px;
}

.signup-shell-sm {
  inline-size: 100%;
  max-inline-size: 440px;
}

.signup-shell-xs {
  inline-size: 100%;
  max-inline-size: 380px;
}

.signup-card {
  border-radius: 12px;
}

.divider-label {
  display: flex;
  align-items: center;
}

.password-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 599.98px) {
  .password-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.social-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.social-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.signin-btn {
  min-block-size: auto;
  block-size: auto;
  padding-block: 2px;
}

.signup-media-col {
  border-inline-start: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background: rgba(var(--v-theme-on-surface), 0.04);
}

.v-theme--dark .signup-cover-img {
  filter: brightness(0.72) contrast(1.04);
}

.legal-link {
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (hover: hover) and (pointer: fine) {
  .legal-link:hover {
    color: rgb(var(--v-theme-primary)) !important;
  }
}
</style>
