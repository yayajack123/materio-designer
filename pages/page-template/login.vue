<script setup lang="ts">
import TemplatePrompt from '@/components/ui/TemplatePrompt.vue'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'

definePageMeta({ sidebarRoute: 'page-template-login' })
useHead({ title: 'Login template' })

type LoginVariant = 'login-01' | 'login-02' | 'login-03' | 'login-04' | 'login-05'

const route = useRoute()
const router = useRouter()

const variants: { value: LoginVariant; label: string }[] = [
  { value: 'login-01', label: 'Simple card' },
  { value: 'login-02', label: 'Two-column split' },
  { value: 'login-03', label: 'Muted social-first' },
  { value: 'login-04', label: 'Split card with image' },
  { value: 'login-05', label: 'Minimal email-only' },
]

const validVariants = new Set<string>(variants.map(item => item.value))

const activeVariant = computed<LoginVariant>({
  get: () => {
    const raw = String(route.query.variant || '')

    return validVariants.has(raw) ? (raw as LoginVariant) : 'login-04'
  },
  set: value => {
    void router.replace({ query: { ...route.query, variant: value } })
  },
})

const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)
const forgotFormRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const submitted = ref(false)
const isSubmitting = ref(false)
const authError = ref('')
const signedInEmail = ref('')

const forgotDialog = ref(false)
const resetEmail = ref('')
const isResetting = ref(false)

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
const emailRule = (value: unknown) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value ?? '').trim()) || 'Enter a valid email address.'
const passwordRule = (value: unknown) => String(value ?? '').length >= 6 || 'Password must be at least 6 characters.'

const submitLogin = async () => {
  submitted.value = true
  authError.value = ''

  const result = await formRef.value?.validate()
  if (!result?.valid)
    return

  isSubmitting.value = true
  window.setTimeout(() => {
    isSubmitting.value = false
    if (email.value.trim().toLowerCase() === 'error@example.com') {
      authError.value = 'Invalid email or password. Try any other valid email to preview the signed-in state.'

      return
    }
    signedInEmail.value = email.value.trim()
    showFeedback(
      activeVariant.value === 'login-05'
        ? `Demo sign-in link confirmed for ${signedInEmail.value}.`
        : `Signed in as ${signedInEmail.value} in this local demo.`,
    )
  }, 300)
}

const signOutDemo = () => {
  signedInEmail.value = ''
  password.value = ''
  submitted.value = false
  authError.value = ''
  showFeedback('Signed out of the local demo session.', 'info')
}

const handleSocialLogin = (provider: string) => {
  showFeedback(`${provider} sign-in is a demo action. Connect an auth provider in production.`, 'info')
}

const openForgotDialog = () => {
  resetEmail.value = email.value.trim()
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

    <VTabs
      v-model="activeVariant"
      class="v-tabs-bordered mb-6"
      aria-label="Login layout variants"
    >
      <VTab
        v-for="item in variants"
        :key="item.value"
        :value="item.value"
      >
        {{ item.label }}
      </VTab>
    </VTabs>

    <!-- Login 01: Simple Centered Card -->
    <div
      v-if="activeVariant === 'login-01'"
      class="login-stage bg-background border pa-4 pa-sm-8 pa-md-12"
    >
      <div class="login-shell-sm mx-auto">
        <VCard
          variant="outlined"
          :elevation="0"
          class="login-card bg-surface pa-6 pa-sm-8"
        >
          <div class="mb-6">
            <h2 class="text-h5 font-weight-semibold text-high-emphasis mb-1">
              Login to your account
            </h2>
            <p class="text-body-2 text-medium-emphasis mb-0">
              Enter your email below to login to your account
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
            v-if="signedInEmail"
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
              Signed in (Demo)
            </h3>
            <p class="text-body-2 text-medium-emphasis mb-5">
              Authenticated as <strong class="text-high-emphasis">{{ signedInEmail }}</strong>.
            </p>
            <VBtn
              variant="outlined"
              block
              @click="signOutDemo"
            >
              Sign out to test again
            </VBtn>
          </div>

          <VForm
            v-else
            ref="formRef"
            :validate-on="submitted ? 'input' : 'submit'"
            @submit.prevent="submitLogin"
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

              <div>
                <div class="d-flex align-center justify-end mb-1">
                  <VBtn
                    variant="text"
                    size="small"
                    color="primary"
                    class="px-1 forgot-btn"
                    @click="openForgotDialog"
                  >
                    Forgot your password?
                  </VBtn>
                </div>
                <VTextField
                  v-model="password"
                  label="Password"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                  :type="showPassword ? 'text' : 'password'"
                  :append-inner-icon="showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                  :rules="[requiredRule, passwordRule]"
                  @click:append-inner="showPassword = !showPassword"
                />
              </div>

              <div class="d-flex flex-column gap-3">
                <VBtn
                  color="primary"
                  type="submit"
                  block
                  :loading="isSubmitting"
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

    <!-- Login 02: Full-Height Two-Column Split with Cover Image -->
    <div
      v-else-if="activeVariant === 'login-02'"
      class="login-stage login-stage--flush bg-surface border overflow-hidden"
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

          <div class="login-shell-xs mx-auto my-auto w-100">
            <div class="text-center mb-6">
              <h2 class="text-h4 font-weight-semibold text-high-emphasis mb-1">
                Login to your account
              </h2>
              <p class="text-body-2 text-medium-emphasis mb-0">
                Enter your email below to login to your account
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
              v-if="signedInEmail"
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
                Signed in (Demo)
              </h3>
              <p class="text-body-2 text-medium-emphasis mb-5">
                Authenticated as <strong class="text-high-emphasis">{{ signedInEmail }}</strong>.
              </p>
              <VBtn
                variant="outlined"
                block
                @click="signOutDemo"
              >
                Sign out to test again
              </VBtn>
            </div>

            <VForm
              v-else
              ref="formRef"
              :validate-on="submitted ? 'input' : 'submit'"
              @submit.prevent="submitLogin"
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

                <div>
                  <div class="d-flex align-center justify-end mb-1">
                    <VBtn
                      variant="text"
                      size="small"
                      color="primary"
                      class="px-1 forgot-btn"
                      @click="openForgotDialog"
                    >
                      Forgot your password?
                    </VBtn>
                  </div>
                  <VTextField
                    v-model="password"
                    label="Password"
                    placeholder="Enter your password"
                    autocomplete="current-password"
                    :type="showPassword ? 'text' : 'password'"
                    :append-inner-icon="showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                    :rules="[requiredRule, passwordRule]"
                    @click:append-inner="showPassword = !showPassword"
                  />
                </div>

                <VBtn
                  color="primary"
                  type="submit"
                  block
                  :loading="isSubmitting"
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

    <!-- Login 03: Muted Background + Brand + Social-First Card -->
    <div
      v-else-if="activeVariant === 'login-03'"
      class="login-stage bg-background border pa-4 pa-sm-8 pa-md-12"
    >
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
            <h2 class="text-h5 font-weight-semibold text-high-emphasis mb-1">
              Welcome back
            </h2>
            <p class="text-body-2 text-medium-emphasis mb-0">
              Login with your Apple or Google account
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
            v-if="signedInEmail"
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
              Signed in (Demo)
            </h3>
            <p class="text-body-2 text-medium-emphasis mb-5">
              Authenticated as <strong class="text-high-emphasis">{{ signedInEmail }}</strong>.
            </p>
            <VBtn
              variant="outlined"
              block
              @click="signOutDemo"
            >
              Sign out to test again
            </VBtn>
          </div>

          <VForm
            v-else
            ref="formRef"
            :validate-on="submitted ? 'input' : 'submit'"
            @submit.prevent="submitLogin"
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
                v-model="email"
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
                    @click="openForgotDialog"
                  >
                    Forgot your password?
                  </VBtn>
                </div>
                <VTextField
                  v-model="password"
                  label="Password"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                  :type="showPassword ? 'text' : 'password'"
                  :append-inner-icon="showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                  :rules="[requiredRule, passwordRule]"
                  @click:append-inner="showPassword = !showPassword"
                />
              </div>

              <VBtn
                color="primary"
                type="submit"
                block
                :loading="isSubmitting"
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

    <!-- Login 04: Centered Split Card with Form & Cover Image -->
    <div
      v-else-if="activeVariant === 'login-04'"
      class="login-stage bg-background border pa-4 pa-sm-8 pa-md-12"
    >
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
                <h2 class="text-h4 font-weight-semibold text-high-emphasis mb-1">
                  Welcome back
                </h2>
                <p class="text-body-2 text-medium-emphasis mb-0">
                  Login to your Materio workspace account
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
                v-if="signedInEmail"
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
                  Signed in (Demo)
                </h3>
                <p class="text-body-2 text-medium-emphasis mb-5">
                  Authenticated locally as <strong class="text-high-emphasis">{{ signedInEmail }}</strong>.
                </p>
                <VBtn
                  variant="outlined"
                  block
                  @click="signOutDemo"
                >
                  Sign out to test again
                </VBtn>
              </div>

              <VForm
                v-else
                ref="formRef"
                :validate-on="submitted ? 'input' : 'submit'"
                @submit.prevent="submitLogin"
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

                  <div>
                    <div class="d-flex align-center justify-end mb-1">
                      <VBtn
                        variant="text"
                        size="small"
                        color="primary"
                        class="px-1 forgot-btn"
                        @click="openForgotDialog"
                      >
                        Forgot your password?
                      </VBtn>
                    </div>
                    <VTextField
                      v-model="password"
                      label="Password"
                      placeholder="Enter your password"
                      autocomplete="current-password"
                      :type="showPassword ? 'text' : 'password'"
                      :append-inner-icon="showPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
                      :rules="[requiredRule, passwordRule]"
                      @click:append-inner="showPassword = !showPassword"
                    />
                  </div>

                  <VBtn
                    color="primary"
                    type="submit"
                    block
                    :loading="isSubmitting"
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

    <!-- Login 05: Minimal Email-Only / Passwordless -->
    <div
      v-else
      class="login-stage bg-surface border pa-6 pa-sm-8 pa-md-12"
    >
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
          <h2 class="text-h5 font-weight-semibold text-high-emphasis mb-1">
            Welcome to Materio Inc.
          </h2>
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
          v-if="authError"
          type="error"
          variant="tonal"
          density="comfortable"
          class="mb-5"
        >
          {{ authError }}
        </VAlert>

        <div
          v-if="signedInEmail"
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
            Simulated sign-in link sent to <strong class="text-high-emphasis">{{ signedInEmail }}</strong>.
          </p>
          <VBtn
            variant="outlined"
            block
            @click="signOutDemo"
          >
            Use another email
          </VBtn>
        </div>

        <VForm
          v-else
          ref="formRef"
          :validate-on="submitted ? 'input' : 'submit'"
          @submit.prevent="submitLogin"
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

.legal-link:hover {
  color: rgb(var(--v-theme-primary)) !important;
}
</style>
