<script setup lang="ts">
import type {
  DemoProduct,
  ProductVariant,
  VariantAddonSetting,
  VariantOptionLevel,
} from '@/composables/useProductManagementDemo'
import { productMoney } from '@/composables/useProductManagementDemo'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import VariantAdvancedDrawer from '@/components/product/VariantAdvancedDrawer.vue'

definePageMeta({ sidebarRoute: 'page-template-product-management' })
useHead({ title: 'Variant Setting' })

const route = useRoute()
const router = useRouter()
const { products } = useProductManagementDemo()

const product = computed(() => products.value.find(item => item.id === route.params.id))

const showTurnOffNotice = ref(true)
const error = ref('')
const snackbar = ref(false)
const feedback = ref('')

const variantLevels = ref<VariantOptionLevel[]>([])
const variantPhotoEnabled = ref(false)
const variantDiscountEnabled = ref(false)
const frozenDelivery = ref(false)
const frozenDeliveryFee = ref<number>(180)
const frozenVariantIds = ref<string[]>([])
const freeDeliveryMinimarket = ref(false)
const draftVariants = ref<ProductVariant[]>([])

const mainVariantDialog = ref(false)
const selectedMainId = ref('')
const advancedDrawer = ref(false)
const activeVariantId = ref<string | null>(null)
const photoInputRef = ref<HTMLInputElement | null>(null)
const pendingPhotoItem = ref<string | null>(null)
const createdObjectUrls = ref<string[]>([])

const makeId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`

const hydrateFromProduct = (source: DemoProduct) => {
  const clonedVariants = JSON.parse(JSON.stringify(source.variants || [])) as ProductVariant[]
  draftVariants.value = clonedVariants.map(item => ({
    ...item,
    distributorPrice: item.distributorPrice ?? item.price,
    variantPoint: item.variantPoint ?? 0,
    discountActive: item.discountActive ?? (item.originalPrice !== null && item.price < item.originalPrice),
    discountPrice: item.discountPrice ?? (item.originalPrice !== null && item.price < item.originalPrice ? item.price : null),
  }))

  if (source.variantLevels?.length) {
    variantLevels.value = JSON.parse(JSON.stringify(source.variantLevels)) as VariantOptionLevel[]
  }
  else if (clonedVariants.length) {
    variantLevels.value = [{
      id: makeId('level'),
      name: 'Variant',
      values: clonedVariants.map(v => v.name),
      photos: {},
    }]
  }
  else {
    variantLevels.value = [{
      id: makeId('level'),
      name: '',
      values: [''],
      photos: {},
    }]
  }

  variantPhotoEnabled.value = Boolean(source.variantPhotoEnabled)
  variantDiscountEnabled.value = Boolean(source.variantDiscountEnabled)
  frozenDelivery.value = Boolean(source.frozenDelivery)
  frozenDeliveryFee.value = source.frozenDeliveryFee ?? 180
  frozenVariantIds.value = [...(source.frozenVariantIds ?? [])]
  freeDeliveryMinimarket.value = Boolean(source.freeDeliveryMinimarket)

  const mainVariant = draftVariants.value.find(item => item.main) ?? draftVariants.value[0]
  selectedMainId.value = mainVariant?.id ?? ''
  error.value = ''
}

watch(
  product,
  current => {
    if (current) hydrateFromProduct(current)
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  createdObjectUrls.value.forEach(url => URL.revokeObjectURL(url))
})

// Sync variant combinations whenever level values change
const syncVariantCombinations = () => {
  const activeLevels = variantLevels.value
    .map(level => level.values.map(v => v.trim()).filter(Boolean))
    .filter(values => values.length > 0)

  if (!activeLevels.length) {
    draftVariants.value = []
    return
  }

  const combinations = activeLevels.reduce<string[]>(
    (acc, values) => acc.length ? acc.flatMap(prefix => values.map(v => `${prefix}, ${v}`)) : values,
    [],
  )

  const existingByName = new Map(draftVariants.value.map(item => [item.name.toLowerCase(), item]))
  const basePrice = product.value?.price ?? 200
  const baseSku = product.value?.sku ?? 'SKU'

  const nextVariants: ProductVariant[] = combinations.map((name, index) => {
    const existing = existingByName.get(name.toLowerCase())
    if (existing) return existing
    return {
      id: makeId('var'),
      name,
      sku: `${baseSku}-${index + 1}`,
      price: basePrice,
      originalPrice: null,
      distributorPrice: basePrice,
      variantPoint: 0,
      discountActive: false,
      discountPrice: null,
      onHand: 0,
      forecasted: 0,
      active: true,
      main: index === 0 && !draftVariants.value.some(v => v.main),
    }
  })

  if (nextVariants.length && !nextVariants.some(v => v.main))
    nextVariants[0].main = true

  draftVariants.value = nextVariants
  const validIds = new Set(nextVariants.map(v => v.id))
  frozenVariantIds.value = frozenVariantIds.value.filter(id => validIds.has(id))
  if (!validIds.has(selectedMainId.value))
    selectedMainId.value = nextVariants.find(v => v.main)?.id ?? nextVariants[0]?.id ?? ''
}

const addLevel = () => {
  if (variantLevels.value.length >= 2) return
  variantLevels.value.push({
    id: makeId('level'),
    name: '',
    values: [''],
    photos: {},
  })
}

const removeLevel = (index: number) => {
  if (variantLevels.value.length <= 1) {
    variantLevels.value[0] = { id: makeId('level'), name: '', values: [''], photos: {} }
  }
  else {
    variantLevels.value.splice(index, 1)
  }
  syncVariantCombinations()
}

const addItem = (levelIndex: number) => {
  variantLevels.value[levelIndex].values.push('')
}

const removeItem = (levelIndex: number, itemIndex: number) => {
  const level = variantLevels.value[levelIndex]
  const removedValue = level.values[itemIndex]
  if (level.values.length <= 1) {
    level.values[0] = ''
  }
  else {
    level.values.splice(itemIndex, 1)
  }
  if (level.photos && removedValue && level.photos[removedValue]) {
    const nextPhotos = { ...level.photos }
    delete nextPhotos[removedValue]
    level.photos = nextPhotos
  }
  syncVariantCombinations()
}

const triggerPhotoUpload = (itemName: string) => {
  pendingPhotoItem.value = itemName
  photoInputRef.value?.click()
}

const onPhotoFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file || !pendingPhotoItem.value || !variantLevels.value[0]) return
  const url = URL.createObjectURL(file)
  createdObjectUrls.value.push(url)
  variantLevels.value[0].photos = {
    ...(variantLevels.value[0].photos ?? {}),
    [pendingPhotoItem.value]: url,
  }
  pendingPhotoItem.value = null
  input.value = ''
}

const removeSinglePhoto = (itemName: string) => {
  if (!variantLevels.value[0]?.photos) return
  const nextPhotos = { ...variantLevels.value[0].photos }
  delete nextPhotos[itemName]
  variantLevels.value[0].photos = nextPhotos
}

const clearAllPhotos = () => {
  if (variantLevels.value[0])
    variantLevels.value[0].photos = {}
}

const levelOnePhotoItems = computed(() =>
  (variantLevels.value[0]?.values ?? []).map(v => v.trim()).filter(Boolean),
)

const openMainVariantModal = () => {
  const currentMain = draftVariants.value.find(v => v.main) ?? draftVariants.value[0]
  selectedMainId.value = currentMain?.id ?? ''
  mainVariantDialog.value = true
}

const saveMainVariant = () => {
  if (!selectedMainId.value) return
  draftVariants.value.forEach(item => {
    item.main = item.id === selectedMainId.value
  })
  mainVariantDialog.value = false
  feedback.value = 'Main variant updated.'
  snackbar.value = true
}

const activeVariant = computed(() =>
  draftVariants.value.find(item => item.id === activeVariantId.value) ?? null,
)

const openAdvancedDrawer = (variantId: string) => {
  activeVariantId.value = variantId
  advancedDrawer.value = true
}

const saveAdvancedSettings = (payload: {
  variantId: string
  minOrderTotalPrice: number | null
  minOrder: number
  maxOrder: number
  allowPointUsage: boolean
  addons: VariantAddonSetting[]
}) => {
  const target = draftVariants.value.find(item => item.id === payload.variantId)
  if (!target) return
  target.minOrderTotalPrice = payload.minOrderTotalPrice
  target.minOrder = payload.minOrder
  target.maxOrder = payload.maxOrder
  target.allowPointUsage = payload.allowPointUsage
  target.addons = payload.addons
  feedback.value = `Advanced settings updated for ${target.name}.`
  snackbar.value = true
}

const discountPercentFor = (variant: ProductVariant) => {
  if (!variant.price || variant.discountPrice === null || variant.discountPrice === undefined)
    return 0
  return Math.max(0, Math.min(100, Math.round(((variant.price - variant.discountPrice) / variant.price) * 100)))
}

const updateDiscountPrice = (variant: ProductVariant, rawValue: string | number) => {
  const parsed = Number(rawValue)
  if (Number.isNaN(parsed)) {
    variant.discountPrice = null
    return
  }
  variant.discountPrice = Math.max(0, Math.min(variant.price, parsed))
}

const updateDiscountPercent = (variant: ProductVariant, rawValue: string | number) => {
  const pct = Math.max(0, Math.min(100, Number(rawValue) || 0))
  variant.discountPrice = Number((variant.price * (1 - pct / 100)).toFixed(2))
}

const allFrozenSelected = computed(() =>
  draftVariants.value.length > 0 && frozenVariantIds.value.length === draftVariants.value.length,
)

const toggleAllFrozen = (checked: boolean | null) => {
  frozenVariantIds.value = checked ? draftVariants.value.map(v => v.id) : []
}

const saveAll = () => {
  if (!product.value) return
  error.value = ''

  if (!draftVariants.value.length) {
    error.value = 'Add at least one variant item before saving.'
    return
  }

  if (draftVariants.value.some(v => !v.sku.trim())) {
    error.value = 'Every variant requires a unique SKU.'
    return
  }

  const externalSkus = products.value
    .filter(item => item.id !== product.value!.id)
    .flatMap(item => [item.sku, ...item.variants.map(v => v.sku)])
    .map(s => s.toLowerCase())

  const ownSkus = draftVariants.value.map(v => v.sku.trim().toLowerCase())
  if (new Set(ownSkus).size !== ownSkus.length || ownSkus.some(sku => externalSkus.includes(sku))) {
    error.value = 'Variant SKUs must be unique across all products.'
    return
  }

  if (draftVariants.value.some(v => Number(v.price) < 0 || Number(v.onHand) < 0)) {
    error.value = 'Variant price and stock on hand must be zero or greater.'
    return
  }

  const normalizedVariants: ProductVariant[] = draftVariants.value.map((item, idx) => {
    const normalPrice = Math.max(0, Number(item.price) || 0)
    const distPrice = item.distributorPrice !== null && item.distributorPrice !== undefined
      ? Math.max(0, Number(item.distributorPrice) || 0)
      : normalPrice
    const useDiscount = variantDiscountEnabled.value && item.discountActive && item.discountPrice !== null && item.discountPrice !== undefined

    return {
      ...item,
      sku: item.sku.trim(),
      price: useDiscount ? Math.min(normalPrice, Math.max(0, Number(item.discountPrice) || 0)) : normalPrice,
      originalPrice: useDiscount ? normalPrice : null,
      distributorPrice: distPrice,
      variantPoint: Math.max(0, Math.floor(Number(item.variantPoint) || 0)),
      onHand: Math.max(0, Math.floor(Number(item.onHand) || 0)),
      forecasted: Math.max(0, Math.floor(Number(item.forecasted) || 0)),
      main: draftVariants.value.some(v => v.main) ? item.main : idx === 0,
    }
  })

  const index = products.value.findIndex(item => item.id === product.value!.id)
  if (index === -1) return

  products.value[index] = {
    ...products.value[index],
    hasVariants: true,
    variantLevels: variantLevels.value.map(level => ({
      ...level,
      name: level.name.trim(),
      values: level.values.map(v => v.trim()).filter(Boolean),
    })),
    variantPhotoEnabled: variantPhotoEnabled.value,
    variantDiscountEnabled: variantDiscountEnabled.value,
    frozenDelivery: frozenDelivery.value,
    frozenDeliveryFee: frozenDelivery.value ? Math.max(0, Number(frozenDeliveryFee.value) || 0) : null,
    frozenVariantIds: frozenDelivery.value ? [...frozenVariantIds.value] : [],
    freeDeliveryMinimarket: freeDeliveryMinimarket.value,
    variants: normalizedVariants,
  }

  router.push({ path: '/page-template/product-management', query: { saved: 'updated' } })
}
</script>

<template>
  <section>
    <UiSectionHeader
      title="Variant Setting"
      title-class="text-h4"
      :back="{ path: '/page-template/product-management' }"
      :description="product ? `${product.name} · ${product.category}${product.subcategories?.length ? ` > ${product.subcategories.join(', ')}` : ''}` : 'Product not found'"
      class="mb-6"
    >
      <template #actions>
        <VBtn
          v-if="product"
          variant="outlined"
          to="/page-template/product-management"
        >
          Discard
        </VBtn>
        <VBtn
          v-if="product"
          prepend-icon="ri-check-line"
          @click="saveAll"
        >
          Save
        </VBtn>
      </template>
    </UiSectionHeader>

    <template v-if="product">
      <VAlert
        v-model="showTurnOffNotice"
        type="info"
        variant="tonal"
        icon="ri-information-line"
        closable
        class="mb-6"
      >
        You can turn off variant on base product settings.
        <NuxtLink
          :to="`/page-template/product-management/${product.id}`"
          class="text-info-darken-1 font-weight-medium text-decoration-underline ms-1"
        >
          Edit product
        </NuxtLink>
      </VAlert>

      <VAlert v-if="error" type="error" variant="tonal" class="mb-6">
        {{ error }}
      </VAlert>

      <div class="d-flex flex-column gap-6">
        <!-- Card 1: Product variant + Variant Table -->
        <VCard class="variant-card" elevation="0">
          <div class="d-flex align-center gap-3 mb-6">
            <div class="variant-card__icon bg-primary-opacity-light text-primary rounded-lg d-flex align-center justify-center flex-shrink-0">
              <VIcon icon="ri-shopping-bag-line" size="20" aria-hidden="true" />
            </div>
            <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">
              Product variant
            </h2>
          </div>

          <!-- Variant Levels -->
          <div class="d-flex flex-column gap-6">
            <div
              v-for="(level, levelIndex) in variantLevels"
              :key="level.id"
              class="variant-level-row"
            >
              <div class="variant-level-row__name">
                <VTextField
                  v-model="level.name"
                  :label="`Level ${levelIndex + 1} - Variant Name`"
                  placeholder="e.g. Color, Size"
                />
              </div>

              <VDivider vertical class="d-none d-md-block" />

              <div class="flex-grow-1 min-w-0 d-flex flex-column gap-5">
                <div class="d-flex flex-wrap align-center justify-space-between gap-3">
                  <div class="d-flex align-center gap-3">
                    <span class="text-body-2 font-weight-medium text-high-emphasis">Variant item :</span>
                    <VBtn
                      variant="outlined"
                      size="small"
                      prepend-icon="ri-add-line"
                      @click="addItem(levelIndex)"
                    >
                      Add
                    </VBtn>
                  </div>
                  <IconBtn
                    :aria-label="`Remove variant level ${levelIndex + 1}`"
                    @click="removeLevel(levelIndex)"
                  >
                    <VIcon icon="ri-close-line" />
                  </IconBtn>
                </div>

                <VRow>
                  <VCol
                    v-for="(_, itemIndex) in level.values"
                    :key="`${level.id}-${itemIndex}`"
                    cols="12"
                    sm="6"
                    md="4"
                  >
                    <div class="d-flex align-center gap-2">
                      <VTextField
                        v-model="level.values[itemIndex]"
                        label="Variant name"
                        placeholder="e.g. Red, S"
                        density="compact"
                        hide-details
                        @update:model-value="syncVariantCombinations"
                      />
                      <IconBtn
                        size="small"
                        :aria-label="`Delete variant item ${itemIndex + 1}`"
                        @click="removeItem(levelIndex, itemIndex)"
                      >
                        <VIcon icon="ri-delete-bin-line" size="18" />
                      </IconBtn>
                    </div>
                  </VCol>
                </VRow>

                <!-- Variant Photo (Level 1 only) -->
                <div v-if="levelIndex === 0" class="d-flex flex-column gap-3">
                  <div class="d-flex align-center gap-3">
                    <span class="text-body-2 font-weight-medium text-high-emphasis">Variant Photo :</span>
                    <VSwitch
                      v-model="variantPhotoEnabled"
                      hide-details
                      density="compact"
                      aria-label="Enable variant photos"
                    />
                  </div>

                  <div
                    v-if="variantPhotoEnabled"
                    class="d-flex align-start justify-space-between gap-3"
                  >
                    <div class="border rounded-lg pa-4 d-flex flex-wrap gap-4 flex-grow-1">
                      <div
                        v-if="!levelOnePhotoItems.length"
                        class="text-body-2 text-medium-emphasis"
                      >
                        Enter Level 1 variant items above to upload photos.
                      </div>
                      <div
                        v-for="itemName in levelOnePhotoItems"
                        :key="itemName"
                        class="variant-photo-tile"
                      >
                        <template v-if="level.photos?.[itemName]">
                          <VImg
                            :src="level.photos[itemName]"
                            :alt="itemName"
                            width="100"
                            height="100"
                            cover
                            class="rounded-lg"
                          />
                          <div class="variant-photo-tile__actions d-flex gap-1">
                            <VBtn
                              icon="ri-pencil-line"
                              size="x-small"
                              variant="flat"
                              color="surface"
                              :aria-label="`Change photo for ${itemName}`"
                              @click="triggerPhotoUpload(itemName)"
                            />
                            <VBtn
                              icon="ri-delete-bin-line"
                              size="x-small"
                              variant="flat"
                              color="error"
                              :aria-label="`Remove photo for ${itemName}`"
                              @click="removeSinglePhoto(itemName)"
                            />
                          </div>
                          <span class="variant-photo-tile__label text-caption text-truncate">
                            {{ itemName }}
                          </span>
                        </template>
                        <button
                          v-else
                          type="button"
                          class="variant-photo-tile__upload rounded-lg border d-flex flex-column align-center justify-center gap-1 pa-2"
                          :aria-label="`Upload photo for ${itemName}`"
                          @click="triggerPhotoUpload(itemName)"
                        >
                          <VIcon icon="ri-add-line" size="22" class="text-medium-emphasis" />
                          <span class="text-caption text-medium-emphasis text-truncate w-100 text-center">
                            {{ itemName }}
                          </span>
                        </button>
                      </div>
                    </div>

                    <IconBtn
                      aria-label="Clear all variant photos"
                      @click="clearAllPhotos"
                    >
                      <VIcon icon="ri-delete-bin-line" />
                    </IconBtn>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <input
            ref="photoInputRef"
            type="file"
            accept="image/*"
            class="d-none"
            @change="onPhotoFileChange"
          >

          <div v-if="variantLevels.length < 2" class="mt-6">
            <VBtn
              variant="outlined"
              prepend-icon="ri-add-line"
              @click="addLevel"
            >
              Add Variant
            </VBtn>
          </div>

          <VDivider class="my-6" />

          <!-- Variant Table -->
          <div class="d-flex flex-wrap align-center justify-space-between gap-3 mb-4">
            <div>
              <h3 class="text-body-1 font-weight-medium text-high-emphasis mb-1">
                Variant Table <span class="text-error">*</span>
              </h3>
              <p class="text-body-2 text-medium-emphasis mb-0">
                Manage your variant with variant table below
              </p>
            </div>
            <VBtn
              variant="outlined"
              :disabled="!draftVariants.length"
              @click="openMainVariantModal"
            >
              Select Main Variant
            </VBtn>
          </div>

          <div v-if="!draftVariants.length" class="border rounded-lg pa-6 text-center text-body-2 text-medium-emphasis">
            Add at least one variant item above to generate the variant table.
          </div>

          <div v-else class="border rounded-lg overflow-x-auto">
            <VTable class="variant-setting-table" aria-label="Variant table">
              <thead>
                <tr>
                  <th scope="col">Variant</th>
                  <th scope="col">Normal Price</th>
                  <th scope="col">Distributor Price</th>
                  <th scope="col">Stock on hand</th>
                  <th scope="col">SKU</th>
                  <th scope="col">Variant Point</th>
                  <th scope="col">Status</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="variant in draftVariants" :key="variant.id">
                  <td>
                    <div class="text-body-1 font-weight-medium text-high-emphasis">
                      {{ variant.name }}
                    </div>
                    <VChip
                      v-if="variant.main"
                      color="info"
                      variant="tonal"
                      size="small"
                      class="mt-1"
                    >
                      Main Variant
                    </VChip>
                  </td>
                  <td>
                    <VTextField
                      v-model.number="variant.price"
                      prefix="NT"
                      type="number"
                      min="0"
                      step="0.01"
                      density="compact"
                      hide-details
                      :aria-label="`Normal price for ${variant.name}`"
                    />
                  </td>
                  <td>
                    <VTextField
                      v-model.number="variant.distributorPrice"
                      prefix="NT"
                      type="number"
                      min="0"
                      step="0.01"
                      density="compact"
                      hide-details
                      :aria-label="`Distributor price for ${variant.name}`"
                    />
                  </td>
                  <td>
                    <VTextField
                      v-model.number="variant.onHand"
                      type="number"
                      min="0"
                      step="1"
                      density="compact"
                      hide-details
                      :aria-label="`Stock on hand for ${variant.name}`"
                    />
                  </td>
                  <td>
                    <VTextField
                      v-model="variant.sku"
                      density="compact"
                      hide-details
                      :aria-label="`SKU for ${variant.name}`"
                    />
                  </td>
                  <td>
                    <VTextField
                      v-model.number="variant.variantPoint"
                      type="number"
                      min="0"
                      step="1"
                      density="compact"
                      hide-details
                      :aria-label="`Variant point for ${variant.name}`"
                    />
                  </td>
                  <td>
                    <VSwitch
                      v-model="variant.active"
                      hide-details
                      density="compact"
                      :aria-label="`Status for ${variant.name}`"
                    />
                  </td>
                  <td>
                    <VBtn
                      icon="ri-settings-3-line"
                      variant="outlined"
                      color="secondary"
                      size="small"
                      class="action-btn"
                      :aria-label="`Advanced settings for ${variant.name}`"
                      @click="openAdvancedDrawer(variant.id)"
                    />
                  </td>
                </tr>
              </tbody>
            </VTable>
          </div>
        </VCard>

        <!-- Card 2: Discount Setting -->
        <VCard class="variant-card" elevation="0">
          <div class="d-flex flex-wrap align-center justify-space-between gap-3">
            <div class="d-flex align-center gap-3">
              <div class="variant-card__icon bg-primary-opacity-light text-primary rounded-lg d-flex align-center justify-center flex-shrink-0">
                <VIcon icon="ri-coupon-3-line" size="20" aria-hidden="true" />
              </div>
              <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">
                Discount Setting
              </h2>
            </div>

            <VSwitch
              v-model="variantDiscountEnabled"
              label="Normal Price Discount"
              hide-details
              density="compact"
            />
          </div>

          <div v-if="variantDiscountEnabled && draftVariants.length" class="border rounded-lg overflow-x-auto mt-6">
            <VTable class="variant-discount-table" aria-label="Variant discount table">
              <thead>
                <tr>
                  <th scope="col">Variant</th>
                  <th scope="col">Normal Price</th>
                  <th scope="col">Discount Price</th>
                  <th scope="col">Discount</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="variant in draftVariants" :key="`discount-${variant.id}`">
                  <td>
                    <span class="text-body-1 font-weight-medium text-high-emphasis">{{ variant.name }}</span>
                  </td>
                  <td>
                    <span class="text-body-1 text-high-emphasis">{{ productMoney(Number(variant.price) || 0) }}</span>
                  </td>
                  <td>
                    <VTextField
                      :model-value="variant.discountPrice ?? variant.price"
                      prefix="NT"
                      type="number"
                      min="0"
                      :max="variant.price"
                      step="0.01"
                      density="compact"
                      hide-details
                      :disabled="!variant.discountActive"
                      :aria-label="`Discount price for ${variant.name}`"
                      @update:model-value="updateDiscountPrice(variant, $event)"
                    />
                  </td>
                  <td>
                    <VTextField
                      :model-value="discountPercentFor(variant)"
                      suffix="%"
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      density="compact"
                      hide-details
                      :disabled="!variant.discountActive"
                      :aria-label="`Discount percentage for ${variant.name}`"
                      @update:model-value="updateDiscountPercent(variant, $event)"
                    />
                  </td>
                  <td>
                    <VSwitch
                      v-model="variant.discountActive"
                      hide-details
                      density="compact"
                      :aria-label="`Discount status for ${variant.name}`"
                    />
                  </td>
                </tr>
              </tbody>
            </VTable>
          </div>
        </VCard>

        <!-- Card 3: Shipping Setting -->
        <VCard class="variant-card" elevation="0">
          <div class="d-flex align-center gap-3 mb-6">
            <div class="variant-card__icon bg-primary-opacity-light text-primary rounded-lg d-flex align-center justify-center flex-shrink-0">
              <VIcon icon="ri-truck-line" size="20" aria-hidden="true" />
            </div>
            <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">
              Shipping Setting
            </h2>
          </div>

          <VRow align="center">
            <VCol cols="12" md="5">
              <div class="border rounded-lg px-4 py-2 d-flex align-center justify-space-between gap-3">
                <VSwitch
                  v-model="frozenDelivery"
                  label="Frozen Delivery"
                  hide-details
                  density="compact"
                />
                <span class="text-body-2 font-weight-medium text-high-emphasis">
                  {{ productMoney(frozenDeliveryFee) }}
                </span>
              </div>
            </VCol>

            <VCol v-if="frozenDelivery" cols="12" md="5">
              <VSelect
                v-model="frozenVariantIds"
                :items="draftVariants"
                item-title="name"
                item-value="id"
                label="Variant Item"
                multiple
                chips
                closable-chips
                hide-details
                density="compact"
              />
            </VCol>

            <VCol v-if="frozenDelivery" cols="12" md="2">
              <VCheckbox
                :model-value="allFrozenSelected"
                label="Select All Variant"
                hide-details
                density="compact"
                @update:model-value="toggleAllFrozen"
              />
            </VCol>
          </VRow>

          <VRow class="mt-2">
            <VCol cols="12" md="5">
              <div class="border rounded-lg px-4 py-2">
                <VSwitch
                  v-model="freeDeliveryMinimarket"
                  label="Free Delivery"
                  hide-details
                  density="compact"
                />
              </div>
            </VCol>
          </VRow>
        </VCard>
      </div>

      <!-- Select Main Variant Dialog -->
      <VDialog v-model="mainVariantDialog" max-width="480" aria-labelledby="select-main-variant-title">
        <VCard>
          <DialogCloseBtn @click="mainVariantDialog = false" />
          <VCardTitle id="select-main-variant-title">
            Select Main Variant
          </VCardTitle>
          <VCardText>
            <VSelect
              v-model="selectedMainId"
              :items="draftVariants"
              item-title="name"
              item-value="id"
              label="Variant"
            />
          </VCardText>
          <VCardActions>
            <VBtn variant="outlined" color="secondary" @click="mainVariantDialog = false">
              Close
            </VBtn>
            <VBtn color="primary" @click="saveMainVariant">
              Save Changes
            </VBtn>
          </VCardActions>
        </VCard>
      </VDialog>

      <!-- Variant Advanced Settings Drawer -->
      <VariantAdvancedDrawer
        v-model="advancedDrawer"
        :variant="activeVariant"
        :all-products="products"
        :exclude-product-id="product.id"
        @save="saveAdvancedSettings"
      />

      <VSnackbar v-model="snackbar" color="success" :timeout="3000">
        {{ feedback }}
        <template #actions>
          <VBtn color="white" variant="text" @click="snackbar = false">Close</VBtn>
        </template>
      </VSnackbar>
    </template>

    <VAlert v-else type="warning" variant="tonal">
      This demo product is unavailable.
      <NuxtLink class="text-primary font-weight-medium ms-1" to="/page-template/product-management">
        Back to products
      </NuxtLink>
    </VAlert>
  </section>
</template>

<style scoped>
.variant-card {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 12px;
  background-color: rgb(var(--v-theme-surface));
  padding: 24px;
}

.variant-card__icon {
  inline-size: 32px;
  block-size: 32px;
}

.variant-level-row {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

@media (min-width: 960px) {
  .variant-level-row {
    flex-direction: row;
    align-items: stretch;
    gap: 24px;
  }

  .variant-level-row__name {
    inline-size: 250px;
    flex-shrink: 0;
  }
}

.variant-photo-tile {
  position: relative;
  inline-size: 100px;
  block-size: 100px;
}

.variant-photo-tile__upload {
  inline-size: 100px;
  block-size: 100px;
  background: transparent;
  cursor: pointer;
  border-style: dashed !important;
}

.variant-photo-tile__actions {
  position: absolute;
  inset-block-start: 6px;
  inset-inline-end: 6px;
}

.variant-photo-tile__label {
  position: absolute;
  inset-block-end: 6px;
  inset-inline-start: 6px;
  max-inline-size: 88px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(var(--v-theme-surface), 0.9);
  color: rgb(var(--v-theme-on-surface));
}

.variant-setting-table {
  min-inline-size: 1120px;
}

.variant-discount-table {
  min-inline-size: 760px;
}

.variant-setting-table :deep(> .v-table__wrapper > table > thead > tr > th),
.variant-discount-table :deep(> .v-table__wrapper > table > thead > tr > th) {
  padding-inline: 20px;
  padding-block: 16px;
}

.variant-setting-table :deep(> .v-table__wrapper > table > tbody > tr > td),
.variant-discount-table :deep(> .v-table__wrapper > table > tbody > tr > td) {
  padding-inline: 20px;
  padding-block: 18px;
  block-size: auto;
}

.variant-setting-table :deep(> .v-table__wrapper > table > tbody > tr > td:nth-child(5)) {
  min-inline-size: 180px;
}

.action-btn {
  inline-size: 34px;
  block-size: 34px;
}
</style>
