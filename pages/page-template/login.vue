<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import TemplatePrompt from '@/components/ui/TemplatePrompt.vue'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'

definePageMeta({ sidebarRoute: 'page-template-login' })
useHead({ title: 'Login template' })

type LoginVariant = 'login-01' | 'login-02' | 'login-03' | 'login-04' | 'login-05'

interface FormHandle {
  validate: () => Promise<{ valid: boolean }>
}

interface LoginVariantState {
  email: string
  password: string
  showPassword: boolean
  submitted: boolean
  isSubmitting: boolean
  authError: string
  signedInEmail: string
}

const createVariantState = (): LoginVariantState => ({
  email: '',
  password: '',
  showPassword: false,
  submitted: false,
  isSubmitting: false,
  authError: '',
  signedInEmail: '',
})

const variantStates = reactive<Record<LoginVariant, LoginVariantState>>({
  'login-01': createVariantState(),
  'login-02': createVariantState(),
  'login-03': createVariantState(),
  'login-04': createVariantState(),
  'login-05': createVariantState(),
})

const formRefs: Partial<Record<LoginVariant, FormHandle | null>> = {}

const setFormRef = (variant: LoginVariant, el: Element | ComponentPublicInstance | null) => {
  formRefs[variant] = el as unknown as FormHandle | null
}

const forgotFormRef = ref<FormHandle | null>(null)
const forgotDialog = ref(false)
const resetEmail = ref('')
const isResetting = ref(false)

const snackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref<'success' | 'info' | 'error'>('success')

const showFeedback = (message: string, color: 'success' | 'info' | 'error' = 'success') => {
  snackbarMessage.value = message
  snackbarColor.value = color
  snackbar.value = true
}

const requiredRule = (value: unknown) => Boolean(String(value ?? '').trim()) || 'This field is required.'
const emailRule = (value: unknown) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value ?? '').trim()) || 'Enter a valid email address.'
const passwordRule = (value: unknown) => String(value ?? '').length >= 6 || 'Password must be at least 6 characters.'

const submitLogin = async (variant: LoginVariant) => {
  const state = variantStates[variant]

  state.submitted = true
  state.authError = ''

  const result = await formRefs[variant]?.validate()
  if (!result?.valid)
    return

  state.isSubmitting = true
  window.setTimeout(() => {
    state.isSubmitting = false
    if (state.email.trim().toLowerCase() === 'error@example.com') {
      state.authError = 'Invalid email or password. Try any other valid email to preview the signed-in state.'

      return
    }
    state.signedInEmail = state.email.trim()
    showFeedback(
      variant === 'login-05'
        ? `Demo sign-in link confirmed for ${state.signedInEmail}.`
        : `Signed in as ${state.signedInEmail} in this local demo.`,
    )
  }, 300)
}

const signOutDemo = (variant: LoginVariant) => {
  const state = variantStates[variant]

  state.signedInEmail = ''
  state.password = ''
  state.submitted = false
  state.authError = ''
  showFeedback('Signed out of the local demo session.', 'info')
}

const handleSocialLogin = (provider: string) => {
  showFeedback(`${provider} sign-in is a demo action. Connect an auth provider in production.`, 'info')
}

const openForgotDialog = (variant: LoginVariant) => {
  resetEmail.value = variantStates[variant].email.trim()
  forgotDialog.value = true
}

const sendResetLink = async () => {
  const result = await forgotFormRef.value?.validate()
  if (!result?.valid)
    return

  isResetting.value = true
  window.setTimeout(() => {
    isResetting.value = false
    forgotDialog.value = false
    showFeedback(`Demo password reset link sent to ${resetEmail.value.trim()}.`)
  }, 250)
}

const socialProviders = [
  { name: 'Apple', icon: 'ri-apple-fill' },
  { name: 'Google', icon: 'ri-google-fill' },
  { name: 'GitHub', icon: 'ri-github-fill' },
]
</script>

<template>
  <section class="login-template-page">
    <UiSectionHeader
      title="Login"
      description="Five authentication layouts adapted from shadcn/ui login-01 to login-05 using Materio design tokens."
      class="mb-6"
    >
      <template #actions>
        <TemplatePrompt template="login" />
      </template>
    </UiSectionHeader>

    <div class="d-flex flex-column gap-10">
      <!-- Login 01: Simple Centered Card -->
      <section
        id="login-01"
        class="login-variant-section"
        aria-labelledby="login-01-title"
      >
        <div class="mb-4">
          <h2
            id="login-01-title"
            class="text-h5 font-weight-semibold text-high-emphasis mb-1"
          >
            Simple card
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-0">
            Centered bordered card with email, password, primary login action, and Google sign-in.
          </p>
        </div>

        <div class="login-stage bg-background border pa-4 pa-sm-8 pa-md-12">
          <div class="login-shell-sm mx-auto">
            <VCard
              variant="outlined"
              :elevation="0"
              class="login-card bg-surface pa-6 pa-sm-8"
            >
              <div class="mb-6">
                <h3 class="text-h5 font-weight-semibold text-high-emphasis mb-1">
                  Login to your account
                </h3>
                <p class="text-body-2 text-medium-emphasis mb-0">
                  Enter your email below to login to your account
                </p>
              </div>

              <VAlert
                v-if="variantStates['login-01'].authError"
                type="error"
                variant="tonal"
                density="comfortable"
                class="mb-5"
              >
                {{ variantStates['login-01'].authError }}
              </VAlert>

              <div
                v-if="variantStates['login-01'].signedInEmail"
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
                  Signed in (Demo)
                </h4>
                <p class="text-body-2 text-medium-emphasis mb-5">
                  Authenticated as <strong class="text-high-emphasis">{{ variantStates['login-01'].signedInEmail }}</strong>.
                </p>
                <VBtn
                  variant="outlined"
                  block
                  @click="signOutDemo('login-01')"
                >
                  Sign out to test again
                </VBtn>
              </div>

              <VForm
                v-else
                :ref="el => setFormRef('login-01', el)"
                :validate-on="variantStates['login-01'].submitted ? 'input' : 'submit'"
                @submit.prevent="submitLogin('login-01')"
              >
                <div class="d-flex flex-column gap-5">
                  <VTextField
                    v-model="variantStates['login-01'].email"
                    label="Email"
                    type="email"
                    placeholder="m@example.com"
                    autocomplete="email"
                    :rules="[requiredRule, emailRule]"
                  />

                  <div>
                    <div class="d-flex align-center justify-end mb-1">
                      <VBtn
                        variant="text"
                        size="small"
                        color="primary"
                        class="px-1 forgot-btn"
                        @click="openForgotDialog('login-01')"
                      >
                        Forgot your password?
                      </VBtn>
                    </div>
                    <VTextField
                      v-model="variantStates['login-01'].password"
                      label="Password"
                      placeholder="Enter your password"
                      autocomplete="current-password"
                      :type="variantStates['login-01'].showPassword ? 'text' : 'password'"
                      :append-inner-icon="variantStates['login-01'].showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                      :rules="[requiredRule, passwordRule]"
                      @click:append-inner="variantStates['login-01'].showPassword = !variantStates['login-01'].showPassword"
                    />
                  </div>

                  <div class="d-flex flex-column gap-3">
                    <VBtn
                      color="primary"
                      type="submit"
                      block
                      :loading="variantStates['login-01'].isSubmitting"
                    >
                      Login
                    </VBtn>
                    <VBtn
                      variant="outlined"
                      color="secondary"
                      block
                      prepend-icon="ri-google-fill"
                      @click="handleSocialLogin('Google')"
                    >
                      Login with Google
                    </VBtn>
                  </div>
                </div>

                <p class="text-body-2 text-medium-emphasis text-center mt-5 mb-0">
                  Don't have an account?
                  <VBtn
                    variant="text"
                    size="small"
                    color="primary"
                    class="px-1 signup-btn"
                    @click="showFeedback('Sign up is not connected in this local demo.', 'info')"
                  >
                    Sign up
                  </VBtn>
                </p>
              </VForm>
            </VCard>
          </div>
        </div>
      </section>

      <!-- Login 02: Full-Height Two-Column Split with Cover Image -->
      <section
        id="login-02"
        class="login-variant-section"
        aria-labelledby="login-02-title"
      >
        <div class="mb-4">
          <h2
            id="login-02-title"
            class="text-h5 font-weight-semibold text-high-emphasis mb-1"
          >
            Two-column split
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-0">
            Full-height split layout with brand header and borderless form on the left and cover image on the right.
          </p>
        </div>

        <div class="login-stage login-stage--flush bg-surface border overflow-hidden">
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

              <div class="login-shell-xs mx-auto my-auto w-100">
                <div class="text-center mb-6">
                  <h3 class="text-h4 font-weight-semibold text-high-emphasis mb-1">
                    Login to your account
                  </h3>
                  <p class="text-body-2 text-medium-emphasis mb-0">
                    Enter your email below to login to your account
                  </p>
                </div>

                <VAlert
                  v-if="variantStates['login-02'].authError"
                  type="error"
                  variant="tonal"
                  density="comfortable"
                  class="mb-5"
                >
                  {{ variantStates['login-02'].authError }}
                </VAlert>

                <div
                  v-if="variantStates['login-02'].signedInEmail"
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
                    Signed in (Demo)
                  </h4>
                  <p class="text-body-2 text-medium-emphasis mb-5">
                    Authenticated as <strong class="text-high-emphasis">{{ variantStates['login-02'].signedInEmail }}</strong>.
                  </p>
                  <VBtn
                    variant="outlined"
                    block
                    @click="signOutDemo('login-02')"
                  >
                    Sign out to test again
                  </VBtn>
                </div>

                <VForm
                  v-else
                  :ref="el => setFormRef('login-02', el)"
                  :validate-on="variantStates['login-02'].submitted ? 'input' : 'submit'"
                  @submit.prevent="submitLogin('login-02')"
                >
                  <div class="d-flex flex-column gap-5">
                    <VTextField
                      v-model="variantStates['login-02'].email"
                      label="Email"
                      type="email"
                      placeholder="m@example.com"
                      autocomplete="email"
                      :rules="[requiredRule, emailRule]"
                    />

                    <div>
                      <div class="d-flex align-center justify-end mb-1">
                        <VBtn
                          variant="text"
                          size="small"
                          color="primary"
                          class="px-1 forgot-btn"
                          @click="openForgotDialog('login-02')"
                        >
                          Forgot your password?
                        </VBtn>
                      </div>
                      <VTextField
                        v-model="variantStates['login-02'].password"
                        label="Password"
                        placeholder="Enter your password"
                        autocomplete="current-password"
                        :type="variantStates['login-02'].showPassword ? 'text' : 'password'"
                        :append-inner-icon="variantStates['login-02'].showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                        :rules="[requiredRule, passwordRule]"
                        @click:append-inner="variantStates['login-02'].showPassword = !variantStates['login-02'].showPassword"
                      />
                    </div>

                    <VBtn
                      color="primary"
                      type="submit"
                      block
                      :loading="variantStates['login-02'].isSubmitting"
                    >
                      Login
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
                    @click="handleSocialLogin('GitHub')"
                  >
                    Login with GitHub
                  </VBtn>

                  <p class="text-body-2 text-medium-emphasis text-center mb-0">
                    Don't have an account?
                    <VBtn
                      variant="text"
                      size="small"
                      color="primary"
                      class="px-1 signup-btn"
                      @click="showFeedback('Sign up is not connected in this local demo.', 'info')"
                    >
                      Sign up
                    </VBtn>
                  </p>
                </VForm>
              </div>
            </VCol>

            <VCol
              cols="12"
              md="6"
              class="d-none d-md-flex login-media-col position-relative"
            >
              <VImg
                src="/images/news/editorial.png"
                alt="Team collaborating around a planning board in a bright workspace"
                cover
                class="login-cover-img h-100 w-100"
              />
            </VCol>
          </VRow>
        </div>
      </section>

      <!-- Login 03: Muted Background + Brand + Social-First Card -->
      <section
        id="login-03"
        class="login-variant-section"
        aria-labelledby="login-03-title"
      >
        <div class="mb-4">
          <h2
            id="login-03-title"
            class="text-h5 font-weight-semibold text-high-emphasis mb-1"
          >
            Muted social-first
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-0">
            Muted stage with centered brand mark, Apple and Google sign-in above email credentials, and legal footer.
          </p>
        </div>

        <div class="login-stage bg-background border pa-4 pa-sm-8 pa-md-12">
          <div class="login-shell-sm mx-auto">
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
              class="login-card bg-surface pa-6 pa-sm-8"
            >
              <div class="text-center mb-6">
                <h3 class="text-h5 font-weight-semibold text-high-emphasis mb-1">
                  Welcome back
                </h3>
                <p class="text-body-2 text-medium-emphasis mb-0">
                  Login with your Apple or Google account
                </p>
              </div>

              <VAlert
                v-if="variantStates['login-03'].authError"
                type="error"
                variant="tonal"
                density="comfortable"
                class="mb-5"
              >
                {{ variantStates['login-03'].authError }}
              </VAlert>

              <div
                v-if="variantStates['login-03'].signedInEmail"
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
                  Signed in (Demo)
                </h4>
                <p class="text-body-2 text-medium-emphasis mb-5">
                  Authenticated as <strong class="text-high-emphasis">{{ variantStates['login-03'].signedInEmail }}</strong>.
                </p>
                <VBtn
                  variant="outlined"
                  block
                  @click="signOutDemo('login-03')"
                >
                  Sign out to test again
                </VBtn>
              </div>

              <VForm
                v-else
                :ref="el => setFormRef('login-03', el)"
                :validate-on="variantStates['login-03'].submitted ? 'input' : 'submit'"
                @submit.prevent="submitLogin('login-03')"
              >
                <div class="d-flex flex-column gap-3">
                  <VBtn
                    variant="outlined"
                    color="secondary"
                    block
                    prepend-icon="ri-apple-fill"
                    @click="handleSocialLogin('Apple')"
                  >
                    Login with Apple
                  </VBtn>
                  <VBtn
                    variant="outlined"
                    color="secondary"
                    block
                    prepend-icon="ri-google-fill"
                    @click="handleSocialLogin('Google')"
                  >
                    Login with Google
                  </VBtn>
                </div>

                <div class="divider-label my-6">
                  <VDivider />
                  <span class="text-caption text-medium-emphasis text-no-wrap px-3">
                    Or continue with
                  </span>
                  <VDivider />
                </div>

                <div class="d-flex flex-column gap-5">
                  <VTextField
                    v-model="variantStates['login-03'].email"
                    label="Email"
                    type="email"
                    placeholder="m@example.com"
                    autocomplete="email"
                    :rules="[requiredRule, emailRule]"
                  />

                  <div>
                    <div class="d-flex align-center justify-end mb-1">
                      <VBtn
                        variant="text"
                        size="small"
                        color="primary"
                        class="px-1 forgot-btn"
                        @click="openForgotDialog('login-03')"
                      >
                        Forgot your password?
                      </VBtn>
                    </div>
                    <VTextField
                      v-model="variantStates['login-03'].password"
                      label="Password"
                      placeholder="Enter your password"
                      autocomplete="current-password"
                      :type="variantStates['login-03'].showPassword ? 'text' : 'password'"
                      :append-inner-icon="variantStates['login-03'].showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                      :rules="[requiredRule, passwordRule]"
                      @click:append-inner="variantStates['login-03'].showPassword = !variantStates['login-03'].showPassword"
                    />
                  </div>

                  <VBtn
                    color="primary"
                    type="submit"
                    block
                    :loading="variantStates['login-03'].isSubmitting"
                  >
                    Login
                  </VBtn>
                </div>

                <p class="text-body-2 text-medium-emphasis text-center mt-5 mb-0">
                  Don't have an account?
                  <VBtn
                    variant="text"
                    size="small"
                    color="primary"
                    class="px-1 signup-btn"
                    @click="showFeedback('Sign up is not connected in this local demo.', 'info')"
                  >
                    Sign up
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

      <!-- Login 04: Centered Split Card with Form & Cover Image -->
      <section
        id="login-04"
        class="login-variant-section"
        aria-labelledby="login-04-title"
      >
        <div class="mb-4">
          <h2
            id="login-04-title"
            class="text-h5 font-weight-semibold text-high-emphasis mb-1"
          >
            Split card with image
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-0">
            Centered 860px bordered split card combining form and icon-only social providers with an editorial cover image.
          </p>
        </div>

        <div class="login-stage bg-background border pa-4 pa-sm-8 pa-md-12">
          <div class="login-shell mx-auto">
            <VCard
              variant="outlined"
              :elevation="0"
              class="login-card bg-surface overflow-hidden"
            >
              <VRow no-gutters>
                <VCol
                  cols="12"
                  md="6"
                  class="pa-6 pa-sm-8 pa-md-10 d-flex flex-column justify-center"
                >
                  <div class="text-center mb-6">
                    <h3 class="text-h4 font-weight-semibold text-high-emphasis mb-1">
                      Welcome back
                    </h3>
                    <p class="text-body-2 text-medium-emphasis mb-0">
                      Login to your Materio workspace account
                    </p>
                  </div>

                  <VAlert
                    v-if="variantStates['login-04'].authError"
                    type="error"
                    variant="tonal"
                    density="comfortable"
                    class="mb-5"
                  >
                    {{ variantStates['login-04'].authError }}
                  </VAlert>

                  <div
                    v-if="variantStates['login-04'].signedInEmail"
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
                      Signed in (Demo)
                    </h4>
                    <p class="text-body-2 text-medium-emphasis mb-5">
                      Authenticated locally as <strong class="text-high-emphasis">{{ variantStates['login-04'].signedInEmail }}</strong>.
                    </p>
                    <VBtn
                      variant="outlined"
                      block
                      @click="signOutDemo('login-04')"
                    >
                      Sign out to test again
                    </VBtn>
                  </div>

                  <VForm
                    v-else
                    :ref="el => setFormRef('login-04', el)"
                    :validate-on="variantStates['login-04'].submitted ? 'input' : 'submit'"
                    @submit.prevent="submitLogin('login-04')"
                  >
                    <div class="d-flex flex-column gap-5">
                      <VTextField
                        v-model="variantStates['login-04'].email"
                        label="Email"
                        type="email"
                        placeholder="m@example.com"
                        autocomplete="email"
                        :rules="[requiredRule, emailRule]"
                      />

                      <div>
                        <div class="d-flex align-center justify-end mb-1">
                          <VBtn
                            variant="text"
                            size="small"
                            color="primary"
                            class="px-1 forgot-btn"
                            @click="openForgotDialog('login-04')"
                          >
                            Forgot your password?
                          </VBtn>
                        </div>
                        <VTextField
                          v-model="variantStates['login-04'].password"
                          label="Password"
                          placeholder="Enter your password"
                          autocomplete="current-password"
                          :type="variantStates['login-04'].showPassword ? 'text' : 'password'"
                          :append-inner-icon="variantStates['login-04'].showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                          :rules="[requiredRule, passwordRule]"
                          @click:append-inner="variantStates['login-04'].showPassword = !variantStates['login-04'].showPassword"
                        />
                      </div>

                      <VBtn
                        color="primary"
                        type="submit"
                        block
                        :loading="variantStates['login-04'].isSubmitting"
                      >
                        Login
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
                        :aria-label="`Login with ${provider.name}`"
                        @click="handleSocialLogin(provider.name)"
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
                          Login with {{ provider.name }}
                        </VTooltip>
                      </VBtn>
                    </div>

                    <p class="text-body-2 text-medium-emphasis text-center mb-0">
                      Don't have an account?
                      <VBtn
                        variant="text"
                        size="small"
                        color="primary"
                        class="px-1 signup-btn"
                        @click="showFeedback('Sign up is not connected in this local demo.', 'info')"
                      >
                        Sign up
                      </VBtn>
                    </p>
                  </VForm>
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                  class="d-none d-md-flex login-media-col position-relative"
                >
                  <VImg
                    src="/images/news/editorial.png"
                    alt="Team collaborating around a planning board in a bright workspace"
                    cover
                    class="login-cover-img h-100 w-100"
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

      <!-- Login 05: Minimal Email-Only / Passwordless -->
      <section
        id="login-05"
        class="login-variant-section"
        aria-labelledby="login-05-title"
      >
        <div class="mb-4">
          <h2
            id="login-05-title"
            class="text-h5 font-weight-semibold text-high-emphasis mb-1"
          >
            Minimal email-only
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-0">
            Passwordless sign-in surface with single email input and Apple or Google fallback buttons.
          </p>
        </div>

        <div class="login-stage bg-surface border pa-6 pa-sm-8 pa-md-12">
          <div class="login-shell-xs mx-auto w-100">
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
                Don't have an account?
                <VBtn
                  variant="text"
                  size="small"
                  color="primary"
                  class="px-1 signup-btn"
                  @click="showFeedback('Sign up is not connected in this local demo.', 'info')"
                >
                  Sign up
                </VBtn>
              </p>
            </div>

            <VAlert
              v-if="variantStates['login-05'].authError"
              type="error"
              variant="tonal"
              density="comfortable"
              class="mb-5"
            >
              {{ variantStates['login-05'].authError }}
            </VAlert>

            <div
              v-if="variantStates['login-05'].signedInEmail"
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
                Simulated sign-in link sent to <strong class="text-high-emphasis">{{ variantStates['login-05'].signedInEmail }}</strong>.
              </p>
              <VBtn
                variant="outlined"
                block
                @click="signOutDemo('login-05')"
              >
                Use another email
              </VBtn>
            </div>

            <VForm
              v-else
              :ref="el => setFormRef('login-05', el)"
              :validate-on="variantStates['login-05'].submitted ? 'input' : 'submit'"
              @submit.prevent="submitLogin('login-05')"
            >
              <div class="d-flex flex-column gap-5">
                <VTextField
                  v-model="variantStates['login-05'].email"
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
                  :loading="variantStates['login-05'].isSubmitting"
                >
                  Login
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
                  @click="handleSocialLogin('Apple')"
                >
                  Apple
                </VBtn>
                <VBtn
                  variant="outlined"
                  color="secondary"
                  block
                  prepend-icon="ri-google-fill"
                  @click="handleSocialLogin('Google')"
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

    <!-- Forgot Password Dialog -->
    <VDialog
      v-model="forgotDialog"
      max-width="440"
      aria-labelledby="forgot-password-title"
    >
      <VForm
        ref="forgotFormRef"
        @submit.prevent="sendResetLink"
      >
        <VCard>
          <DialogCloseBtn @click="forgotDialog = false" />
          <VCardTitle id="forgot-password-title">
            Reset password
          </VCardTitle>
          <VCardText>
            <p class="text-body-2 text-medium-emphasis mb-4">
              Enter your account email to preview the password reset confirmation flow in this local demo.
            </p>
            <VTextField
              v-model="resetEmail"
              label="Email"
              type="email"
              placeholder="m@example.com"
              :rules="[requiredRule, emailRule]"
            />
          </VCardText>
          <VCardActions>
            <VBtn
              color="secondary"
              variant="outlined"
              @click="forgotDialog = false"
            >
              Cancel
            </VBtn>
            <VBtn
              color="primary"
              type="submit"
              :loading="isResetting"
            >
              Send reset link
            </VBtn>
          </VCardActions>
        </VCard>
      </VForm>
    </VDialog>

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
.login-variant-section {
  scroll-margin-block-start: 88px;
}

.login-stage {
  min-block-size: 620px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-stage--flush {
  align-items: stretch;
}

.login-shell {
  inline-size: 100%;
  max-inline-size: 860px;
}

.login-shell-sm {
  inline-size: 100%;
  max-inline-size: 420px;
}

.login-shell-xs {
  inline-size: 100%;
  max-inline-size: 360px;
}

.login-card {
  border-radius: 12px;
}

.divider-label {
  display: flex;
  align-items: center;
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

.forgot-btn,
.signup-btn {
  min-block-size: auto;
  block-size: auto;
  padding-block: 2px;
}

.login-media-col {
  border-inline-start: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background: rgba(var(--v-theme-on-surface), 0.04);
}

.v-theme--dark .login-cover-img {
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
