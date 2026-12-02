<script setup lang="ts">
definePageMeta({ public: true, layout: 'blank' })
useHead({ title: 'Academy login | UI Showcase' })

const role = ref<'staff' | 'teacher'>('staff')
const username = ref('')
const password = ref('')
const remember = ref(false)
const visible = ref(false)
const submitted = ref(false)
const loading = ref(false)
const signedIn = ref(false)
const form = ref<{ validate: () => Promise<{ valid: boolean }>; resetValidation: () => void } | null>(null)
const forgot = ref(false)
const required = (value: string) => Boolean(value.trim()) || 'This field is required.'
let timer: ReturnType<typeof setTimeout> | undefined

const submit = async () => {
  if (loading.value)
    return
  submitted.value = true
  if (!(await form.value?.validate())?.valid)
    return
  loading.value = true
  timer = setTimeout(() => {
    loading.value = false
    signedIn.value = true
    password.value = ''
  }, 400)
}

const switchRole = () => {
  role.value = role.value === 'staff' ? 'teacher' : 'staff'
  password.value = ''
  submitted.value = false
  form.value?.resetValidation()
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <main class="academy-layout bg-surface">
    <div class="academy-pattern">
      <img
        src="/images/academy/timedoor-logo-white.svg"
        alt="Timedoor Academy"
        width="185"
        height="48"
        class="academy-brand-white d-block"
      >
    </div>
    <div class="academy-stage pa-6 pa-sm-8">
      <header class="academy-mobile-header">
        <div class="academy-brand rounded pa-2">
          <img src="/images/academy/timedoor-logo.png" alt="Timedoor Academy" width="156" height="37" class="d-block">
        </div>
      </header>
      <div class="academy-form mx-auto w-100 py-12">
        <div class="text-center mb-10">
          <h2 class="text-h4 mb-2">{{ role === 'staff' ? 'Staff login' : 'Teacher login' }}</h2>
          <p class="text-body-1 mb-0 text-medium-emphasis">
            {{ role === 'staff' ? 'Log in to manage system operations' : 'Log in to manage your classes and students' }}
          </p>
        </div>
        <VAlert v-if="signedIn" type="success" variant="tonal" role="status">
          <div class="text-body-1 font-weight-medium">Login preview complete</div>
          <p class="text-body-2 mt-2">{{ username }} is signed in as {{ role }} in this local demo.</p>
          <VBtn variant="outlined" color="success" @click="signedIn = false">Back to login</VBtn>
        </VAlert>
        <VForm v-else ref="form" :validate-on="submitted ? 'input' : 'submit'" @submit.prevent="submit">
          <div class="d-flex flex-column gap-6">
            <VTextField v-model="username" label="Username" autocomplete="username" :rules="[required]" :disabled="loading" />
            <VTextField
              v-model="password"
              label="Password"
              autocomplete="current-password"
              :type="visible ? 'text' : 'password'"
              :rules="[required]"
              :disabled="loading"
            >
              <template #append-inner>
                <VBtn
                  :icon="visible ? 'ri-eye-off-line' : 'ri-eye-line'"
                  :aria-label="visible ? 'Hide password' : 'Show password'"
                  :aria-pressed="visible"
                  variant="text"
                  color="secondary"
                  size="small"
                  :disabled="loading"
                  @click="visible = !visible"
                />
              </template>
            </VTextField>
          </div>
          <div class="d-flex align-center justify-space-between flex-wrap gap-2 mt-4 mb-8">
            <VCheckbox v-model="remember" label="Remember me" :disabled="loading" hide-details />
            <VBtn variant="text" size="small" :disabled="loading" @click="forgot = true">Forgot password?</VBtn>
          </div>
          <VBtn type="submit" color="primary" rounded="pill" block :loading="loading">Login</VBtn>
          <div class="text-center mt-10">
            <p class="text-body-2 mb-3">Are you a {{ role === 'staff' ? 'teacher' : 'staff member' }}? Click the button below</p>
            <VBtn variant="outlined" color="primary" rounded="pill" block :disabled="loading" @click="switchRole">
              Login as {{ role === 'staff' ? 'teacher' : 'staff' }}
            </VBtn>
          </div>
        </VForm>
      </div>
      <footer class="text-center">
        <p class="text-body-2 mb-2">© Timedoor Academy {{ new Date().getFullYear() }}</p>
        <p class="text-caption text-medium-emphasis mb-0">Demo only. No account connected.</p>
      </footer>
    </div>
    <VDialog v-model="forgot" max-width="440">
      <VCard title="Forgot password?">
        <VCardText>
          Password recovery is not connected in this preview. Contact your academy administrator to recover your account.
        </VCardText>
        <VCardActions class="px-6 pb-5">
          <VSpacer />
          <VBtn color="primary" variant="flat" @click="forgot = false">Back to login</VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </main>
</template>

<style scoped>
.academy-layout {
  display: grid;
  grid-template-columns: 5fr 7fr;
  min-block-size: 100dvh;
}

.academy-pattern {
  background: rgb(var(--v-theme-primary)) url('/images/academy/login-illustration.png') center / cover no-repeat;
  padding-block-start: 64px;
  padding-inline-start: 50px;
}

.academy-brand-white {
  max-inline-size: 100%;
  block-size: auto;
}

.academy-mobile-header {
  display: none;
}

.academy-stage {
  display: flex;
  flex-direction: column;
  min-inline-size: 0;
  min-block-size: 100dvh;
}

.academy-stage header,
.academy-stage footer {
  flex-shrink: 0;
}

.academy-stage footer {
  margin-block-start: auto;
}

.academy-form {
  max-inline-size: 488px;
  margin-block: auto;
}

.academy-brand {
  inline-size: fit-content;
  background: rgb(var(--v-theme-on-primary));
}

@media (max-width: 959px) {
  .academy-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .academy-pattern {
    display: none;
  }

  .academy-mobile-header {
    display: block;
  }
}
</style>
