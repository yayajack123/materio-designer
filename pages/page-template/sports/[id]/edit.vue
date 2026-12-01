<script setup lang="ts">
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import { BOOKING_TYPE_OPTIONS, type BookingTypeKey } from '@/data/sportsArena'

definePageMeta({
  sidebarRoute: 'page-template-sports',
  public: true,
})

const route = useRoute()
const router = useRouter()

const sportId = computed(() => String(route.params.id || ''))
const { getSportById, updateSportBasic } = useSportsArenaDemo()
const sport = getSportById(sportId.value)

useHead(() => ({
  title: sport.value ? `Edit ${sport.value.name} — Olahraga` : 'Edit Olahraga',
}))

interface EditFormState {
  arenaName: string
  phoneCode: string
  phoneNumber: string
  email: string
  address: string
  latitude: string
  longitude: string
  bookingTypes: Record<BookingTypeKey, boolean>
  hideArenaInfoInApp: boolean
  bannerImage: string
  floorPlanImage: string
}

const createFormState = (): EditFormState => ({
  arenaName: sport.value?.arenaName ?? '',
  phoneCode: sport.value?.phoneCode ?? '+62',
  phoneNumber: sport.value?.phoneNumber ?? '',
  email: sport.value?.email ?? '',
  address: sport.value?.address ?? '',
  latitude: sport.value?.latitude ?? '',
  longitude: sport.value?.longitude ?? '',
  bookingTypes: {
    court_only: sport.value?.bookingTypes.court_only ?? true,
    court_coach: sport.value?.bookingTypes.court_coach ?? false,
    group_class: sport.value?.bookingTypes.group_class ?? false,
  },
  hideArenaInfoInApp: sport.value?.hideArenaInfoInApp ?? false,
  bannerImage: sport.value?.bannerImage ?? '',
  floorPlanImage: sport.value?.floorPlanImage ?? '',
})

const form = reactive<EditFormState>(createFormState())
const initialSnapshot = ref(JSON.stringify(createFormState()))
const locationSearch = ref('')
const submitted = ref(false)
const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)

const discardDialog = ref(false)
const snackbarOpen = ref(false)
const snackbarText = ref('')
const snackbarColor = ref<'success' | 'error'>('success')

const isDirty = computed(() => JSON.stringify(form) !== initialSnapshot.value)

const phoneCodeOptions = ['+62', '+65', '+60']

const emailRules = [
  (v: string) => Boolean(v?.trim()) || 'Email wajib diisi.',
  (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Format email tidak valid.',
]

const requiredRule = (label: string) => (v: string) =>
  Boolean(v?.trim()) || `${label} wajib diisi.`

const bannerInputRef = ref<HTMLInputElement | null>(null)
const floorPlanInputRef = ref<HTMLInputElement | null>(null)

const MAX_UPLOAD_BYTES = 500 * 1024

const notify = (text: string, color: 'success' | 'error' = 'success') => {
  snackbarText.value = text
  snackbarColor.value = color
  snackbarOpen.value = true
}

const handleImageFile = (target: 'bannerImage' | 'floorPlanImage', event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''

  if (!file)
    return

  if (!['image/png', 'image/jpeg'].includes(file.type)) {
    notify('Format file harus .png atau .jpg.', 'error')
    return
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    notify('Ukuran file maksimal 500 KB.', 'error')
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string')
      form[target] = reader.result
  }
  reader.readAsDataURL(file)
}

const detailRoute = computed(() => ({
  name: 'page-template-sports-id',
  params: { id: sportId.value },
  query: { tab: 'informasi' },
}))

const handleBackOrCancel = () => {
  if (isDirty.value) {
    discardDialog.value = true
    return
  }

  router.push(detailRoute.value)
}

const confirmDiscard = () => {
  discardDialog.value = false
  router.push(detailRoute.value)
}

const handleSave = async () => {
  if (!sport.value)
    return

  submitted.value = true
  const result = await formRef.value?.validate()
  if (result && !result.valid) {
    notify('Periksa kembali field yang wajib diisi.', 'error')
    return
  }

  updateSportBasic(sport.value.id, {
    arenaName: form.arenaName.trim(),
    phoneCode: form.phoneCode,
    phoneNumber: form.phoneNumber.trim(),
    email: form.email.trim(),
    address: form.address.trim(),
    latitude: form.latitude.trim(),
    longitude: form.longitude.trim(),
    bookingTypes: { ...form.bookingTypes },
    hideArenaInfoInApp: form.hideArenaInfoInApp,
    bannerImage: form.bannerImage,
    floorPlanImage: form.floorPlanImage,
  })

  initialSnapshot.value = JSON.stringify(form)
  notify('Perubahan informasi olahraga berhasil disimpan.')
  router.push(detailRoute.value)
}
</script>

<template>
  <section class="sport-edit-page">
    <template v-if="sport">
      <UiSectionHeader
        :title="sport.name"
        class="mb-6"
        @back="handleBackOrCancel"
      >
        <template #prepend>
          <IconBtn
            color="secondary"
            variant="flat"
            aria-label="Kembali ke detail olahraga"
            @click="handleBackOrCancel"
          >
            <VIcon
              icon="ri-arrow-left-line"
              aria-hidden="true"
            />
          </IconBtn>
        </template>

        <template #actions>
          <VBtn
            variant="outlined"
            color="secondary"
            @click="handleBackOrCancel"
          >
            Batalkan
          </VBtn>
          <VBtn
            color="primary"
            prepend-icon="ri-check-line"
            @click="handleSave"
          >
            Simpan
          </VBtn>
        </template>
      </UiSectionHeader>

      <VForm
        ref="formRef"
        :validate-on="submitted ? 'input' : 'submit'"
        @submit.prevent="handleSave"
      >
        <VRow>
          <!-- Left 8 Columns: Informasi Dasar + Lokasi -->
          <VCol
            cols="12"
            lg="8"
            class="d-flex flex-column gap-6"
          >
            <!-- Card: Informasi Dasar -->
            <VCard
              variant="outlined"
              class="bg-surface"
              :elevation="0"
            >
              <VCardText class="pa-6">
                <div class="d-flex align-center gap-3 mb-6">
                  <VAvatar
                    color="secondary"
                    variant="tonal"
                    rounded
                    size="32"
                    aria-hidden="true"
                  >
                    <VIcon
                      icon="ri-book-read-line"
                      size="18"
                    />
                  </VAvatar>
                  <h2 class="text-h6 font-weight-medium mb-0">
                    Informasi Dasar
                  </h2>
                </div>

                <VRow>
                  <VCol cols="12">
                    <VTextField
                      v-model="form.email"
                      label="Email"
                      type="email"
                      placeholder="badmintoninfo@tmsquare.com"
                      :rules="emailRules"
                      density="comfortable"
                    />
                  </VCol>

                  <VCol
                    cols="4"
                    sm="3"
                  >
                    <VSelect
                      v-model="form.phoneCode"
                      :items="phoneCodeOptions"
                      label="Kode"
                      density="comfortable"
                      hide-details
                    />
                  </VCol>

                  <VCol
                    cols="8"
                    sm="9"
                  >
                    <VTextField
                      v-model="form.phoneNumber"
                      label="Nomor Telepon"
                      placeholder="891829323"
                      :rules="[requiredRule('Nomor Telepon')]"
                      density="comfortable"
                    />
                  </VCol>

                  <VCol cols="12">
                    <p class="text-body-2 font-weight-medium text-high-emphasis mb-2">
                      Tipe Pemesanan
                    </p>
                    <VRow dense>
                      <VCol
                        v-for="opt in BOOKING_TYPE_OPTIONS"
                        :key="opt.key"
                        cols="12"
                        sm="4"
                      >
                        <VSwitch
                          v-model="form.bookingTypes[opt.key]"
                          :label="opt.editLabel"
                          color="primary"
                          density="compact"
                          hide-details
                        />
                      </VCol>
                    </VRow>
                  </VCol>
                </VRow>
              </VCardText>
            </VCard>

            <!-- Card: Lokasi -->
            <VCard
              variant="outlined"
              class="bg-surface"
              :elevation="0"
            >
              <VCardText class="pa-6">
                <div class="d-flex align-center gap-3 mb-6">
                  <VAvatar
                    color="secondary"
                    variant="tonal"
                    rounded
                    size="32"
                    aria-hidden="true"
                  >
                    <VIcon
                      icon="ri-road-map-line"
                      size="18"
                    />
                  </VAvatar>
                  <h2 class="text-h6 font-weight-medium mb-0">
                    Lokasi
                  </h2>
                </div>

                <VRow>
                  <VCol cols="12">
                    <VTextField
                      v-model="locationSearch"
                      placeholder="Cari alamat..."
                      prepend-inner-icon="ri-search-line"
                      density="comfortable"
                      hide-details
                      clearable
                      aria-label="Cari alamat lokasi"
                    />
                  </VCol>

                  <VCol cols="12">
                    <div class="map-preview rounded border overflow-hidden position-relative">
                      <img
                        :src="sport.mapPreviewImage"
                        :alt="`Peta lokasi ${form.arenaName}`"
                        class="map-preview__img"
                      >
                      <div
                        class="map-preview__pin"
                        aria-hidden="true"
                      >
                        <VIcon
                          icon="ri-map-pin-2-fill"
                          color="error"
                          size="32"
                        />
                      </div>
                    </div>
                  </VCol>

                  <VCol
                    cols="12"
                    sm="6"
                  >
                    <VTextField
                      v-model="form.latitude"
                      label="Latitude"
                      placeholder="1.130475"
                      density="comfortable"
                      hide-details
                    />
                  </VCol>

                  <VCol
                    cols="12"
                    sm="6"
                  >
                    <VTextField
                      v-model="form.longitude"
                      label="Longitude"
                      placeholder="104.053060"
                      density="comfortable"
                      hide-details
                    />
                  </VCol>

                  <VCol cols="12">
                    <VTextarea
                      v-model="form.address"
                      label="Alamat"
                      rows="2"
                      auto-grow
                      :rules="[requiredRule('Alamat')]"
                      density="comfortable"
                    />
                  </VCol>
                </VRow>
              </VCardText>
            </VCard>
          </VCol>

          <!-- Right 4 Columns: Pengaturan + Upload Gambar -->
          <VCol
            cols="12"
            lg="4"
          >
            <VCard
              variant="outlined"
              class="bg-surface"
              :elevation="0"
            >
              <VCardText class="pa-6 d-flex flex-column gap-5">
                <div class="d-flex align-center gap-3">
                  <VAvatar
                    color="secondary"
                    variant="tonal"
                    rounded
                    size="32"
                    aria-hidden="true"
                  >
                    <VIcon
                      icon="ri-settings-3-line"
                      size="18"
                    />
                  </VAvatar>
                  <h2 class="text-h6 font-weight-medium mb-0">
                    Pengaturan
                  </h2>
                </div>

                <div>
                  <VTextField
                    v-model="form.arenaName"
                    label="Nama Arena"
                    :rules="[requiredRule('Nama Arena')]"
                    density="comfortable"
                    class="mb-2"
                  />
                  <VCheckbox
                    v-model="form.hideArenaInfoInApp"
                    label="Sembunyikan nama & jumlah lapangan di aplikasi"
                    density="compact"
                    hide-details
                  />
                </div>

                <!-- Banner Upload (2:1) -->
                <div>
                  <p class="text-body-2 font-weight-medium text-high-emphasis mb-2">
                    Banner di aplikasi
                  </p>
                  <div class="upload-box upload-box--banner rounded border overflow-hidden position-relative">
                    <img
                      v-if="form.bannerImage"
                      :src="form.bannerImage"
                      :alt="`Banner ${form.arenaName}`"
                      class="upload-box__img"
                    >
                    <div
                      v-else
                      class="upload-box__empty d-flex flex-column align-center justify-center gap-1 pa-4 text-center"
                    >
                      <VIcon
                        icon="ri-add-line"
                        size="24"
                        class="text-medium-emphasis"
                      />
                      <span class="text-caption text-medium-emphasis">Upload cover image</span>
                    </div>

                    <div class="upload-box__actions pa-2 d-flex justify-end">
                      <VBtn
                        size="x-small"
                        color="surface"
                        variant="flat"
                        prepend-icon="ri-upload-2-line"
                        @click="bannerInputRef?.click()"
                      >
                        Ganti foto
                      </VBtn>
                    </div>
                  </div>
                  <input
                    ref="bannerInputRef"
                    type="file"
                    accept="image/png,image/jpeg"
                    class="d-none"
                    @change="handleImageFile('bannerImage', $event)"
                  >
                  <p class="text-caption text-medium-emphasis mt-2 mb-0">
                    Unggah foto dengan ratio 2:1 dengan format .png, .jpg ukuran maksimal 500kb
                  </p>
                </div>

                <VDivider />

                <!-- Denah Lapangan Upload (1:1) -->
                <div>
                  <p class="text-body-2 font-weight-medium text-high-emphasis mb-2">
                    Denah Lapangan
                  </p>
                  <div class="upload-box upload-box--square rounded border overflow-hidden position-relative">
                    <img
                      v-if="form.floorPlanImage"
                      :src="form.floorPlanImage"
                      :alt="`Denah ${form.arenaName}`"
                      class="upload-box__img"
                    >
                    <div
                      v-else
                      class="upload-box__empty d-flex flex-column align-center justify-center gap-1 pa-4 text-center"
                    >
                      <VIcon
                        icon="ri-add-line"
                        size="24"
                        class="text-medium-emphasis"
                      />
                      <span class="text-caption text-medium-emphasis">Upload denah lapangan</span>
                    </div>

                    <div class="upload-box__actions pa-2 d-flex justify-end">
                      <VBtn
                        size="x-small"
                        color="surface"
                        variant="flat"
                        prepend-icon="ri-upload-2-line"
                        @click="floorPlanInputRef?.click()"
                      >
                        Ganti foto
                      </VBtn>
                    </div>
                  </div>
                  <input
                    ref="floorPlanInputRef"
                    type="file"
                    accept="image/png,image/jpeg"
                    class="d-none"
                    @change="handleImageFile('floorPlanImage', $event)"
                  >
                  <p class="text-caption text-medium-emphasis mt-2 mb-0">
                    Unggah foto dengan ratio 1:1 dengan format .png, .jpg ukuran maksimal 500kb
                  </p>
                </div>
              </VCardText>
            </VCard>
          </VCol>
        </VRow>
      </VForm>

      <!-- Discard Changes Confirmation Dialog -->
      <VDialog
        v-model="discardDialog"
        max-width="420"
        aria-labelledby="discard-sport-edit-title"
      >
        <VCard>
          <VCardTitle
            id="discard-sport-edit-title"
            class="pa-6 pb-2 text-h6 font-weight-medium"
          >
            Batalkan perubahan?
          </VCardTitle>
          <VCardText class="px-6 pb-4 text-body-2 text-medium-emphasis">
            Perubahan pada informasi arena olahraga belum disimpan dan akan hilang jika Anda keluar dari halaman ini.
          </VCardText>
          <VDivider />
          <VCardActions class="pa-4 px-6 d-flex justify-end gap-3">
            <VBtn
              variant="outlined"
              color="secondary"
              @click="discardDialog = false"
            >
              Lanjut edit
            </VBtn>
            <VBtn
              color="error"
              @click="confirmDiscard"
            >
              Ya, batalkan
            </VBtn>
          </VCardActions>
        </VCard>
      </VDialog>
    </template>

    <!-- Not Found -->
    <VCard
      v-else
      variant="outlined"
      class="bg-surface text-center pa-10"
      :elevation="0"
    >
      <h2 class="text-h6 font-weight-medium mb-2">
        Arena olahraga tidak ditemukan
      </h2>
      <VBtn
        color="primary"
        prepend-icon="ri-arrow-left-line"
        to="/page-template/sports"
      >
        Kembali ke daftar olahraga
      </VBtn>
    </VCard>

    <VSnackbar
      v-model="snackbarOpen"
      :color="snackbarColor"
      timeout="2800"
    >
      {{ snackbarText }}
    </VSnackbar>
  </section>
</template>

<style scoped lang="scss">
.map-preview {
  block-size: 260px;
  background-color: rgba(var(--v-theme-on-surface), 0.04);
}

.map-preview__img {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}

.map-preview__pin {
  position: absolute;
  inset-block-start: 50%;
  inset-inline-start: 50%;
  transform: translate(-50%, -85%);
  pointer-events: none;
}

.upload-box {
  background-color: rgba(var(--v-theme-on-surface), 0.04);
}

.upload-box--banner {
  aspect-ratio: 2 / 1;
}

.upload-box--square {
  aspect-ratio: 1 / 1;
}

.upload-box__img {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}

.upload-box__empty {
  inline-size: 100%;
  block-size: 100%;
}

.upload-box__actions {
  position: absolute;
  inset-inline: 0;
  inset-block-end: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.45));
}
</style>
