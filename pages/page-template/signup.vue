<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import TemplatePrompt from '@/components/ui/TemplatePrompt.vue'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'

definePageMeta({ sidebarRoute: 'page-template-signup' })
useHead({ title: 'Signup template' })

type SignupVariant = 'signup-01' | 'signup-02' | 'signup-03' | 'signup-04' | 'signup-05'

interface FormHandle {
  validate: () => Promise<{ valid: boolean }>
}

interface SignupVariantState {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  showPassword: boolean
  showConfirmPassword: boolean
  submitted: boolean
  isSubmitting: boolean
  authError: string
  createdAccount: { name: string; email: string } | null
}

const createVariantState = (): SignupVariantState => ({
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  showPassword: false,
  showConfirmPassword: false,
  submitted: false,
  isSubmitting: false,
  authError: '',
  createdAccount: null,
})

const variantStates = reactive<Record<SignupVariant, SignupVariantState>>({
  'signup-01': createVariantState(),
  'signup-02': createVariantState(),
  'signup-03': createVariantState(),
  'signup-04': createVariantState(),
  'signup-05': createVariantState(),
})

const formRefs: Partial<Record<SignupVariant, FormHandle | null>> = {}

const setFormRef = (variant: SignupVariant, el: Element | ComponentPublicInstance | null) => {
  formRefs[variant] = el as unknown as FormHandle | null
}

const snackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref<'success' | 'info' | 'error'>('success')

const showFeedback = (message: string, color: 'success' | 'info' | 'error' = 'success') => {
  snackbarMessage.value = message
  snackbarColor.value = color
  snackbar.value = true
}

const requiredRule = (value: unknown) => Boolean(String(value ?? '').trim()) || 'This field is required.'
const nameRule = (value: unknown) => String(value ?? '').trim().length >= 2 || 'Enter at least 2 characters.'
const emailRule = (value: unknown) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value ?? '').trim()) || 'Enter a valid email address.'
const passwordRule = (value: unknown) => String(value ?? '').length >= 8 || 'Password must be at least 8 characters.'

const confirmPasswordRule = (variant: SignupVariant) => (value: unknown) =>
  String(value ?? '') === variantStates[variant].password || 'Passwords do not match.'

const submitSignup = async (variant: SignupVariant) => {
  const state = variantStates[variant]

  state.submitted = true
  state.authError = ''

  const result = await formRefs[variant]?.validate()
  if (!result?.valid)
    return

  state.isSubmitting = true
  window.setTimeout(() => {
    state.isSubmitting = false
    const normalizedEmail = state.email.trim().toLowerCase()
    if (normalizedEmail === 'taken@example.com' || normalizedEmail === 'error@example.com') {
      state.authError = 'An account with this email already exists. Try another valid email to preview the created state.'

      return
    }
    state.createdAccount = {
      name: state.fullName.trim(),
      email: state.email.trim(),
    }
    showFeedback(
      variant === 'signup-05'
        ? `Demo verification link sent to ${state.createdAccount.email}.`
        : `Account created for ${state.createdAccount.email} in this local demo.`,
    )
  }, 300)
}

const resetDemo = (variant: SignupVariant) => {
  const state = variantStates[variant]

  state.createdAccount = null
  state.password = ''
  state.confirmPassword = ''
  state.submitted = false
  state.authError = ''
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

    <div class="d-flex flex-column gap-10">
      <!-- Signup 01: Simple Centered Card -->
      <section
        id="signup-01"
        class="signup-variant-section"
        aria-labelledby="signup-01-title"
      >
        <div class="mb-4">
          <h2
            id="signup-01-title"
            class="text-h5 font-weight-semibold text-high-emphasis mb-1"
          >
            Simple card
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-0">
            Centered bordered card with full name, email, password confirmation, and Google sign-up.
          </p>
        </div>

        <div class="signup-stage bg-background border pa-4 pa-sm-8 pa-md-12">
          <div class="signup-shell-sm mx-auto">
            <VCard
              variant="outlined"
              :elevation="0"
              class="signup-card bg-surface pa-6 pa-sm-8"
            >
              <div class="mb-6">
                <h3 class="text-h5 font-weight-semibold text-high-emphasis mb-1">
                  Create an account
                </h3>
                <p class="text-body-2 text-medium-emphasis mb-0">
                  Enter your information below to create your account
                </p>
              </div>

              <VAlert
                v-if="variantStates['signup-01'].authError"
                type="error"
                variant="tonal"
                density="comfortable"
                class="mb-5"
              >
                {{ variantStates['signup-01'].authError }}
              </VAlert>

              <div
                v-if="variantStates['signup-01'].createdAccount"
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
                <h4 class="text-h6 font-weight-medium text-high-emphasis mb-1">
                  Account created (Demo)
                </h4>
                <p class="text-body-2 text-medium-emphasis mb-5">
                  Registered
                  <strong
                    v-if="variantStates['signup-01'].createdAccount.name"
                    class="text-high-emphasis"
                  >{{ variantStates['signup-01'].createdAccount.name }}</strong>
                  <span v-if="variantStates['signup-01'].createdAccount.name"> (</span><strong class="text-high-emphasis">{{ variantStates['signup-01'].createdAccount.email }}</strong><span v-if="variantStates['signup-01'].createdAccount.name">)</span>.
                </p>
                <VBtn
                  variant="outlined"
                  block
                  @click="resetDemo('signup-01')"
                >
                  Create another account
                </VBtn>
              </div>

              <VForm
                v-else
                :ref="el => setFormRef('signup-01', el)"
                :validate-on="variantStates['signup-01'].submitted ? 'input' : 'submit'"
                @submit.prevent="submitSignup('signup-01')"
              >
                <div class="d-flex flex-column gap-4">
                  <VTextField
                    v-model="variantStates['signup-01'].fullName"
                    label="Full name"
                    type="text"
                    placeholder="John Doe"
                    autocomplete="name"
                    :rules="[requiredRule, nameRule]"
                  />

                  <VTextField
                    v-model="variantStates['signup-01'].email"
                    label="Email"
                    type="email"
                    placeholder="m@example.com"
                    autocomplete="email"
                    hint="We'll use this to contact you. We will not share your email."
                    persistent-hint
                    :rules="[requiredRule, emailRule]"
                  />

                  <VTextField
                    v-model="variantStates['signup-01'].password"
                    label="Password"
                    placeholder="Create a password"
                    autocomplete="new-password"
                    hint="Must be at least 8 characters long."
                    persistent-hint
                    :type="variantStates['signup-01'].showPassword ? 'text' : 'password'"
                    :append-inner-icon="variantStates['signup-01'].showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                    :rules="[requiredRule, passwordRule]"
                    @click:append-inner="variantStates['signup-01'].showPassword = !variantStates['signup-01'].showPassword"
                  />

                  <VTextField
                    v-model="variantStates['signup-01'].confirmPassword"
                    label="Confirm password"
                    placeholder="Confirm your password"
                    autocomplete="new-password"
                    hint="Please confirm your password."
                    persistent-hint
                    :type="variantStates['signup-01'].showConfirmPassword ? 'text' : 'password'"
                    :append-inner-icon="variantStates['signup-01'].showConfirmPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                    :rules="[requiredRule, confirmPasswordRule('signup-01')]"
                    @click:append-inner="variantStates['signup-01'].showConfirmPassword = !variantStates['signup-01'].showConfirmPassword"
                  />

                  <div class="d-flex flex-column gap-3 mt-1">
                    <VBtn
                      color="primary"
                      type="submit"
                      block
                      :loading="variantStates['signup-01'].isSubmitting"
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
      </section>

      <!-- Signup 02: Full-Height Two-Column Split with Cover Image -->
      <section
        id="signup-02"
        class="signup-variant-section"
        aria-labelledby="signup-02-title"
      >
        <div class="mb-4">
          <h2
            id="signup-02-title"
            class="text-h5 font-weight-semibold text-high-emphasis mb-1"
          >
            Two-column split
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-0">
            Full-height split layout with brand header, borderless registration form, GitHub option, and cover image.
          </p>
        </div>

        <div class="signup-stage signup-stage--flush bg-surface border overflow-hidden">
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
                  <h3 class="text-h4 font-weight-semibold text-high-emphasis mb-1">
                    Create your account
                  </h3>
                  <p class="text-body-2 text-medium-emphasis mb-0">
                    Fill in the form below to create your account
                  </p>
                </div>

                <VAlert
                  v-if="variantStates['signup-02'].authError"
                  type="error"
                  variant="tonal"
                  density="comfortable"
                  class="mb-5"
                >
                  {{ variantStates['signup-02'].authError }}
                </VAlert>

                <div
                  v-if="variantStates['signup-02'].createdAccount"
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
                  <h4 class="text-h6 font-weight-medium text-high-emphasis mb-1">
                    Account created (Demo)
                  </h4>
                  <p class="text-body-2 text-medium-emphasis mb-5">
                    Registered
                    <strong
                      v-if="variantStates['signup-02'].createdAccount.name"
                      class="text-high-emphasis"
                    >{{ variantStates['signup-02'].createdAccount.name }}</strong>
                    <span v-if="variantStates['signup-02'].createdAccount.name"> (</span><strong class="text-high-emphasis">{{ variantStates['signup-02'].createdAccount.email }}</strong><span v-if="variantStates['signup-02'].createdAccount.name">)</span>.
                  </p>
                  <VBtn
                    variant="outlined"
                    block
                    @click="resetDemo('signup-02')"
                  >
                    Create another account
                  </VBtn>
                </div>

                <VForm
                  v-else
                  :ref="el => setFormRef('signup-02', el)"
                  :validate-on="variantStates['signup-02'].submitted ? 'input' : 'submit'"
                  @submit.prevent="submitSignup('signup-02')"
                >
                  <div class="d-flex flex-column gap-4">
                    <VTextField
                      v-model="variantStates['signup-02'].fullName"
                      label="Full name"
                      type="text"
                      placeholder="John Doe"
                      autocomplete="name"
                      :rules="[requiredRule, nameRule]"
                    />

                    <VTextField
                      v-model="variantStates['signup-02'].email"
                      label="Email"
                      type="email"
                      placeholder="m@example.com"
                      autocomplete="email"
                      hint="We'll use this to contact you. We will not share your email."
                      persistent-hint
                      :rules="[requiredRule, emailRule]"
                    />

                    <VTextField
                      v-model="variantStates['signup-02'].password"
                      label="Password"
                      placeholder="Create a password"
                      autocomplete="new-password"
                      hint="Must be at least 8 characters long."
                      persistent-hint
                      :type="variantStates['signup-02'].showPassword ? 'text' : 'password'"
                      :append-inner-icon="variantStates['signup-02'].showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                      :rules="[requiredRule, passwordRule]"
                      @click:append-inner="variantStates['signup-02'].showPassword = !variantStates['signup-02'].showPassword"
                    />

                    <VTextField
                      v-model="variantStates['signup-02'].confirmPassword"
                      label="Confirm password"
                      placeholder="Confirm your password"
                      autocomplete="new-password"
                      hint="Please confirm your password."
                      persistent-hint
                      :type="variantStates['signup-02'].showConfirmPassword ? 'text' : 'password'"
                      :append-inner-icon="variantStates['signup-02'].showConfirmPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                      :rules="[requiredRule, confirmPasswordRule('signup-02')]"
                      @click:append-inner="variantStates['signup-02'].showConfirmPassword = !variantStates['signup-02'].showConfirmPassword"
                    />

                    <VBtn
                      color="primary"
                      type="submit"
                      block
                      class="mt-1"
                      :loading="variantStates['signup-02'].isSubmitting"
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
      </section>

      <!-- Signup 03: Muted Background + Brand + Centered Card -->
      <section
        id="signup-03"
        class="signup-variant-section"
        aria-labelledby="signup-03-title"
      >
        <div class="mb-4">
          <h2
            id="signup-03-title"
            class="text-h5 font-weight-semibold text-high-emphasis mb-1"
          >
            Muted card
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-0">
            Muted stage with centered brand mark, side-by-side password inputs, and legal caption.
          </p>
        </div>

        <div class="signup-stage bg-background border pa-4 pa-sm-8 pa-md-12">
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
                <h3 class="text-h5 font-weight-semibold text-high-emphasis mb-1">
                  Create your account
                </h3>
                <p class="text-body-2 text-medium-emphasis mb-0">
                  Enter your email below to create your account
                </p>
              </div>

              <VAlert
                v-if="variantStates['signup-03'].authError"
                type="error"
                variant="tonal"
                density="comfortable"
                class="mb-5"
              >
                {{ variantStates['signup-03'].authError }}
              </VAlert>

              <div
                v-if="variantStates['signup-03'].createdAccount"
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
                <h4 class="text-h6 font-weight-medium text-high-emphasis mb-1">
                  Account created (Demo)
                </h4>
                <p class="text-body-2 text-medium-emphasis mb-5">
                  Registered
                  <strong
                    v-if="variantStates['signup-03'].createdAccount.name"
                    class="text-high-emphasis"
                  >{{ variantStates['signup-03'].createdAccount.name }}</strong>
                  <span v-if="variantStates['signup-03'].createdAccount.name"> (</span><strong class="text-high-emphasis">{{ variantStates['signup-03'].createdAccount.email }}</strong><span v-if="variantStates['signup-03'].createdAccount.name">)</span>.
                </p>
                <VBtn
                  variant="outlined"
                  block
                  @click="resetDemo('signup-03')"
                >
                  Create another account
                </VBtn>
              </div>

              <VForm
                v-else
                :ref="el => setFormRef('signup-03', el)"
                :validate-on="variantStates['signup-03'].submitted ? 'input' : 'submit'"
                @submit.prevent="submitSignup('signup-03')"
              >
                <div class="d-flex flex-column gap-4">
                  <VTextField
                    v-model="variantStates['signup-03'].fullName"
                    label="Full name"
                    type="text"
                    placeholder="John Doe"
                    autocomplete="name"
                    :rules="[requiredRule, nameRule]"
                  />

                  <VTextField
                    v-model="variantStates['signup-03'].email"
                    label="Email"
                    type="email"
                    placeholder="m@example.com"
                    autocomplete="email"
                    :rules="[requiredRule, emailRule]"
                  />

                  <div>
                    <div class="password-grid">
                      <VTextField
                        v-model="variantStates['signup-03'].password"
                        label="Password"
                        placeholder="Password"
                        autocomplete="new-password"
                        :type="variantStates['signup-03'].showPassword ? 'text' : 'password'"
                        :append-inner-icon="variantStates['signup-03'].showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                        :rules="[requiredRule, passwordRule]"
                        @click:append-inner="variantStates['signup-03'].showPassword = !variantStates['signup-03'].showPassword"
                      />

                      <VTextField
                        v-model="variantStates['signup-03'].confirmPassword"
                        label="Confirm password"
                        placeholder="Confirm"
                        autocomplete="new-password"
                        :type="variantStates['signup-03'].showConfirmPassword ? 'text' : 'password'"
                        :append-inner-icon="variantStates['signup-03'].showConfirmPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                        :rules="[requiredRule, confirmPasswordRule('signup-03')]"
                        @click:append-inner="variantStates['signup-03'].showConfirmPassword = !variantStates['signup-03'].showConfirmPassword"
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
                    :loading="variantStates['signup-03'].isSubmitting"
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
      </section>

      <!-- Signup 04: Centered Split Card with Form & Cover Image -->
      <section
        id="signup-04"
        class="signup-variant-section"
        aria-labelledby="signup-04-title"
      >
        <div class="mb-4">
          <h2
            id="signup-04-title"
            class="text-h5 font-weight-semibold text-high-emphasis mb-1"
          >
            Split card with image
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-0">
            Centered 860px bordered split card combining email, paired passwords, and 3-column social icons with a cover image.
          </p>
        </div>

        <div class="signup-stage bg-background border pa-4 pa-sm-8 pa-md-12">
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
                    <h3 class="text-h4 font-weight-semibold text-high-emphasis mb-1">
                      Create your account
                    </h3>
                    <p class="text-body-2 text-medium-emphasis mb-0">
                      Enter your email below to create your account
                    </p>
                  </div>

                  <VAlert
                    v-if="variantStates['signup-04'].authError"
                    type="error"
                    variant="tonal"
                    density="comfortable"
                    class="mb-5"
                  >
                    {{ variantStates['signup-04'].authError }}
                  </VAlert>

                  <div
                    v-if="variantStates['signup-04'].createdAccount"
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
                    <h4 class="text-h5 font-weight-medium text-high-emphasis mb-1">
                      Account created (Demo)
                    </h4>
                    <p class="text-body-2 text-medium-emphasis mb-5">
                      Registered locally as <strong class="text-high-emphasis">{{ variantStates['signup-04'].createdAccount.email }}</strong>.
                    </p>
                    <VBtn
                      variant="outlined"
                      block
                      @click="resetDemo('signup-04')"
                    >
                      Create another account
                    </VBtn>
                  </div>

                  <VForm
                    v-else
                    :ref="el => setFormRef('signup-04', el)"
                    :validate-on="variantStates['signup-04'].submitted ? 'input' : 'submit'"
                    @submit.prevent="submitSignup('signup-04')"
                  >
                    <div class="d-flex flex-column gap-4">
                      <VTextField
                        v-model="variantStates['signup-04'].email"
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
                            v-model="variantStates['signup-04'].password"
                            label="Password"
                            placeholder="Password"
                            autocomplete="new-password"
                            :type="variantStates['signup-04'].showPassword ? 'text' : 'password'"
                            :append-inner-icon="variantStates['signup-04'].showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                            :rules="[requiredRule, passwordRule]"
                            @click:append-inner="variantStates['signup-04'].showPassword = !variantStates['signup-04'].showPassword"
                          />

                          <VTextField
                            v-model="variantStates['signup-04'].confirmPassword"
                            label="Confirm password"
                            placeholder="Confirm"
                            autocomplete="new-password"
                            :type="variantStates['signup-04'].showConfirmPassword ? 'text' : 'password'"
                            :append-inner-icon="variantStates['signup-04'].showConfirmPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                            :rules="[requiredRule, confirmPasswordRule('signup-04')]"
                            @click:append-inner="variantStates['signup-04'].showConfirmPassword = !variantStates['signup-04'].showConfirmPassword"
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
                        :loading="variantStates['signup-04'].isSubmitting"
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
      </section>

      <!-- Signup 05: Minimal Email-Only / Passwordless -->
      <section
        id="signup-05"
        class="signup-variant-section"
        aria-labelledby="signup-05-title"
      >
        <div class="mb-4">
          <h2
            id="signup-05-title"
            class="text-h5 font-weight-semibold text-high-emphasis mb-1"
          >
            Minimal email-only
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-0">
            Passwordless registration surface with single email input and Apple or Google fallback buttons.
          </p>
        </div>

        <div class="signup-stage bg-surface border pa-6 pa-sm-8 pa-md-12">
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
              <h3 class="text-h5 font-weight-semibold text-high-emphasis mb-1">
                Welcome to Materio Inc.
              </h3>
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
              v-if="variantStates['signup-05'].authError"
              type="error"
              variant="tonal"
              density="comfortable"
              class="mb-5"
            >
              {{ variantStates['signup-05'].authError }}
            </VAlert>

            <div
              v-if="variantStates['signup-05'].createdAccount"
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
              <h4 class="text-h6 font-weight-medium text-high-emphasis mb-1">
                Check your inbox (Demo)
              </h4>
              <p class="text-body-2 text-medium-emphasis mb-5">
                Simulated verification link sent to <strong class="text-high-emphasis">{{ variantStates['signup-05'].createdAccount.email }}</strong>.
              </p>
              <VBtn
                variant="outlined"
                block
                @click="resetDemo('signup-05')"
              >
                Use another email
              </VBtn>
            </div>

            <VForm
              v-else
              :ref="el => setFormRef('signup-05', el)"
              :validate-on="variantStates['signup-05'].submitted ? 'input' : 'submit'"
              @submit.prevent="submitSignup('signup-05')"
            >
              <div class="d-flex flex-column gap-5">
                <VTextField
                  v-model="variantStates['signup-05'].email"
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
                  :loading="variantStates['signup-05'].isSubmitting"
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
      </section>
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
.signup-variant-section {
  scroll-margin-block-start: 88px;
}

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
