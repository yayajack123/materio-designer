<script setup lang="ts">
import type { DemoProduct, ProductVariant } from '@/composables/useProductManagementDemo'
import { productMoney } from '@/composables/useProductManagementDemo'
import { requiredValidator } from '@core/utils/validators'
import CategorySelectDialog from '@/components/product/CategorySelectDialog.vue'
import RelatedProductDialog from '@/components/product/RelatedProductDialog.vue'

const props = defineProps<{
  product?: DemoProduct
  existingProducts: DemoProduct[]
}>()

const emit = defineEmits<{
  save: [product: DemoProduct]
}>()

const initialImages = props.product?.images?.length
  ? [...props.product.images]
  : props.product?.image
    ? [props.product.image]
    : []

const hasInitialDiscount = Boolean(
  props.product?.discountEnabled
  || (props.product?.originalPrice !== null
    && props.product?.originalPrice !== undefined
    && props.product.originalPrice > props.product.price),
)

const initialNormalPrice = hasInitialDiscount && props.product?.originalPrice
  ? props.product.originalPrice
  : (props.product?.price ?? 200)

const initialDiscountPrice = hasInitialDiscount
  ? (props.product?.discountPrice ?? props.product?.price ?? null)
  : null

const initialDiscountPercent = hasInitialDiscount && initialNormalPrice > 0 && initialDiscountPrice !== null
  ? Math.round(((initialNormalPrice - initialDiscountPrice) / initialNormalPrice) * 100)
  : (props.product?.discountPercent ?? null)

const draft = reactive({
  id: props.product?.id ?? '',
  name: props.product?.name ?? '',
  sku: props.product?.sku ?? '',
  category: props.product?.category ?? '',
  subcategories: [...(props.product?.subcategories ?? [])],
  images: initialImages,
  videoUrl: props.product?.videoUrl ?? '',
  description: props.product?.description ?? '',
  hasVariants: props.product?.hasVariants ?? Boolean(props.product?.variants?.length),
  addonIds: [...(props.product?.addonIds ?? [])],
  frequentlyPurchasedIds: [...(props.product?.frequentlyPurchasedIds ?? [])],
  normalPrice: initialNormalPrice,
  distributorPrice: props.product?.distributorPrice ?? initialNormalPrice,
  discountEnabled: hasInitialDiscount,
  discountPrice: initialDiscountPrice,
  discountPercent: initialDiscountPercent,
  frozenDelivery: props.product?.frozenDelivery ?? true,
  freeDeliveryMinimarket: props.product?.freeDeliveryMinimarket ?? false,
  paymentMethods: props.product?.paymentMethods?.length
    ? [...props.product.paymentMethods]
    : ['Cash on Delivery', 'Transfer Manual', 'Minimarket Payment'],
  onHand: props.product?.onHand ?? 0,
  forecasted: props.product?.forecasted ?? 0,
  minOrderTotalPrice: props.product?.minOrderTotalPrice ?? 200,
  minOrder: props.product?.minOrder ?? 1,
  maxOrder: props.product?.maxOrder ?? 1,
  productPoint: props.product?.productPoint ?? 20,
  allowPointUsage: props.product?.allowPointUsage ?? false,
  active: props.product?.active ?? true,
  orders: props.product?.orders ?? 0,
  variants: props.product?.variants ? JSON.parse(JSON.stringify(props.product.variants)) as ProductVariant[] : [] as ProductVariant[],
})

const formRef = ref()
const error = ref('')
const descriptionError = ref('')
const categoryDialog = ref(false)
const addonDialog = ref(false)
const fptDialog = ref(false)
const imageInputRef = ref<HTMLInputElement | null>(null)
const videoInputRef = ref<HTMLInputElement | null>(null)
const editorRef = ref<HTMLDivElement | null>(null)
const draggingImageIndex = ref<number | null>(null)
const draggingFptIndex = ref<number | null>(null)

const categoryDisplay = computed(() => {
  if (!draft.category) return ''
  return draft.subcategories.length
    ? `${draft.category} > ${draft.subcategories.join(', ')}`
    : draft.category
})

const addonProducts = computed(() =>
  draft.addonIds
    .map(id => props.existingProducts.find(item => item.id === id))
    .filter((item): item is DemoProduct => Boolean(item)),
)

const fptProducts = computed(() =>
  draft.frequentlyPurchasedIds
    .map(id => props.existingProducts.find(item => item.id === id))
    .filter((item): item is DemoProduct => Boolean(item)),
)

const nonnegative = (value: unknown) =>
  (value !== '' && value !== null && Number.isFinite(Number(value)) && Number(value) >= 0) || 'Enter a number of zero or more.'

const wholeNumber = (value: unknown) =>
  (value !== '' && value !== null && Number.isInteger(Number(value)) && Number(value) >= 0) || 'Enter a whole number of zero or more.'

const onCategorySave = (payload: { category: string; subcategories: string[] }) => {
  draft.category = payload.category
  draft.subcategories = payload.subcategories
}

const triggerImagePicker = () => imageInputRef.value?.click()
const triggerVideoPicker = () => videoInputRef.value?.click()

const handleImageFiles = (event: Event) => {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  const remaining = Math.max(0, 10 - draft.images.length)
  files.slice(0, remaining).forEach(file => {
    draft.images.push(URL.createObjectURL(file))
  })
  input.value = ''
}

const removeImage = (index: number) => {
  draft.images.splice(index, 1)
}

const swapImages = (targetIndex: number) => {
  if (draggingImageIndex.value === null || draggingImageIndex.value === targetIndex) return
  const [moved] = draft.images.splice(draggingImageIndex.value, 1)
  draft.images.splice(targetIndex, 0, moved)
  draggingImageIndex.value = null
}

const handleVideoFile = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file)
    draft.videoUrl = URL.createObjectURL(file)
  input.value = ''
}

const clearVideo = () => {
  draft.videoUrl = ''
}

const onEditorInput = () => {
  draft.description = editorRef.value?.innerHTML ?? ''
  if (editorRef.value?.textContent?.trim())
    descriptionError.value = ''
}

const execFormat = (command: string) => {
  editorRef.value?.focus()
  document.execCommand(command)
  onEditorInput()
}

onMounted(() => {
  if (editorRef.value && draft.description)
    editorRef.value.innerHTML = draft.description
})

const onDiscountPriceInput = (value: string | number | null) => {
  if (value === '' || value === null) {
    draft.discountPrice = null
    draft.discountPercent = null
    return
  }
  const price = Number(value)
  draft.discountPrice = price
  if (draft.normalPrice > 0 && Number.isFinite(price))
    draft.discountPercent = Math.max(0, Math.min(100, Math.round(((draft.normalPrice - price) / draft.normalPrice) * 100)))
}

const onDiscountPercentInput = (value: string | number | null) => {
  if (value === '' || value === null) {
    draft.discountPercent = null
    draft.discountPrice = null
    return
  }
  const percent = Math.max(0, Math.min(100, Number(value)))
  draft.discountPercent = percent
  if (Number.isFinite(draft.normalPrice))
    draft.discountPrice = Number((draft.normalPrice * (1 - percent / 100)).toFixed(2))
}

const removeAddon = (id: string) => {
  draft.addonIds = draft.addonIds.filter(item => item !== id)
}

const removeFpt = (id: string) => {
  draft.frequentlyPurchasedIds = draft.frequentlyPurchasedIds.filter(item => item !== id)
}

const swapFpt = (targetIndex: number) => {
  if (draggingFptIndex.value === null || draggingFptIndex.value === targetIndex) return
  const [moved] = draft.frequentlyPurchasedIds.splice(draggingFptIndex.value, 1)
  draft.frequentlyPurchasedIds.splice(targetIndex, 0, moved)
  draggingFptIndex.value = null
}

const paymentOptions = ['Cash on Delivery', 'Transfer Manual', 'Minimarket Payment']

const save = async () => {
  error.value = ''
  descriptionError.value = ''
  const result = await formRef.value?.validate()
  const plainDesc = editorRef.value?.textContent?.trim() ?? draft.description.replace(/<[^>]*>/g, '').trim()
  if (!plainDesc)
    descriptionError.value = 'Description is required.'

  if (!result?.valid || !plainDesc) {
    error.value = 'Please complete all required fields before saving.'
    return
  }

  const externalSkus = props.existingProducts
    .filter(item => item.id !== draft.id)
    .flatMap(item => [item.sku, ...item.variants.map(variant => variant.sku)])

  const effectiveSku = draft.sku.trim() || `PRD-${Date.now().toString().slice(-6)}`
  const ownSkus = [effectiveSku, ...draft.variants.map(item => item.sku.trim())].map(v => v.toLowerCase())

  if (
    (!draft.hasVariants && (new Set(ownSkus).size !== ownSkus.length || ownSkus.some(sku => externalSkus.some(v => v.toLowerCase() === sku))))
    || (draft.hasVariants && draft.variants.some(v => externalSkus.some(ext => ext.toLowerCase() === v.sku.trim().toLowerCase())))
  ) {
    error.value = 'Product and variant SKUs must be unique.'
    return
  }

  const normalPrice = Number(draft.normalPrice) || 0
  const useDiscount = !draft.hasVariants && draft.discountEnabled && draft.discountPrice !== null && String(draft.discountPrice) !== ''
  const sellingPrice = useDiscount ? Number(draft.discountPrice) : normalPrice
  const originalPrice = useDiscount ? normalPrice : null

  if (originalPrice !== null && sellingPrice > originalPrice) {
    error.value = 'Discount price must be less than or equal to the normal price.'
    return
  }

  const normalizeVariant = (item: ProductVariant) => ({
    ...item,
    name: item.name.trim(),
    sku: item.sku.trim(),
    price: Number(item.price),
    originalPrice: item.originalPrice === null || String(item.originalPrice) === '' ? null : Number(item.originalPrice),
    onHand: Number(item.onHand),
    forecasted: Number(item.forecasted),
  })

  emit('save', {
    id: draft.id,
    name: draft.name.trim(),
    sku: effectiveSku,
    image: draft.images[0] || props.product?.image || '',
    images: [...draft.images],
    videoUrl: draft.videoUrl,
    category: draft.category.trim(),
    subcategories: [...draft.subcategories],
    description: draft.description,
    price: sellingPrice,
    originalPrice,
    distributorPrice: Number(draft.distributorPrice) || 0,
    discountEnabled: draft.discountEnabled,
    discountPrice: draft.discountPrice !== null ? Number(draft.discountPrice) : null,
    discountPercent: draft.discountPercent !== null ? Number(draft.discountPercent) : null,
    onHand: Number(draft.onHand) || 0,
    forecasted: Number(draft.forecasted) || 0,
    active: draft.active,
    orders: draft.orders,
    hasVariants: draft.hasVariants,
    addonIds: [...draft.addonIds],
    frequentlyPurchasedIds: [...draft.frequentlyPurchasedIds],
    frozenDelivery: draft.frozenDelivery,
    freeDeliveryMinimarket: draft.freeDeliveryMinimarket,
    paymentMethods: [...draft.paymentMethods],
    minOrderTotalPrice: Number(draft.minOrderTotalPrice) || 0,
    minOrder: Number(draft.minOrder) || 1,
    maxOrder: Number(draft.maxOrder) || 1,
    productPoint: Number(draft.productPoint) || 0,
    allowPointUsage: draft.allowPointUsage,
    variants: draft.hasVariants ? draft.variants.map(normalizeVariant) : [],
  })
}

defineExpose({ submit: save })
</script>

<template>
  <VForm ref="formRef" class="product-form" @submit.prevent="save">
    <VAlert v-if="error" type="error" variant="tonal" class="mb-5">
      {{ error }}
    </VAlert>

    <div class="d-flex flex-column gap-5">
      <!-- Basic Information -->
      <VCard class="product-form__card" elevation="0">
        <VCardText class="pa-6">
          <div class="d-flex align-center gap-3 mb-6">
            <div class="product-form__icon-tile">
              <VIcon icon="ri-book-read-line" size="20" color="primary" aria-hidden="true" />
            </div>
            <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">Basic Information</h2>
          </div>

          <div class="d-flex flex-column gap-5">
            <VTextField
              v-model="draft.name"
              label="Name"
              placeholder="Enter product name"
              :rules="[requiredValidator]"
            />

            <VTextField
              :model-value="categoryDisplay"
              label="Category"
              placeholder="Select category"
              readonly
              append-inner-icon="ri-arrow-down-s-line"
              :rules="[requiredValidator]"
              class="cursor-pointer"
              @click="categoryDialog = true"
            />
          </div>
        </VCardText>
      </VCard>

      <!-- Product Details -->
      <VCard class="product-form__card" elevation="0">
        <VCardText class="pa-6">
          <div class="d-flex align-center gap-3 mb-6">
            <div class="product-form__icon-tile">
              <VIcon icon="ri-shopping-bag-3-line" size="20" color="primary" aria-hidden="true" />
            </div>
            <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">Product Details</h2>
          </div>

          <!-- Product image -->
          <div class="mb-6">
            <p class="text-body-1 font-weight-medium text-high-emphasis mb-1">
              Product image <span class="text-error">*</span>
            </p>
            <p class="text-body-2 text-medium-emphasis mb-4">
              Photo format must be .jpg .jpeg .png and min size. 300 x 300 px (for optimal images, use a min. size of 1,200 x 1,200 px). Click and drag to swap position product photos. Maximal 10 photos.
            </p>

            <div v-if="draft.images.length" class="d-flex flex-wrap gap-3 mb-4">
              <div
                v-for="(src, index) in draft.images"
                :key="`${src}-${index}`"
                draggable="true"
                class="product-form__image-thumb"
                @dragstart="draggingImageIndex = index"
                @dragover.prevent
                @drop.prevent="swapImages(index)"
              >
                <img :src="src" :alt="`Product photo ${index + 1}`" class="product-form__image-img">
                <IconBtn
                  size="x-small"
                  color="error"
                  variant="flat"
                  class="product-form__image-remove"
                  :aria-label="`Remove image ${index + 1}`"
                  @click="removeImage(index)"
                >
                  <VIcon icon="ri-close-line" size="14" />
                </IconBtn>
              </div>
            </div>

            <input
              ref="imageInputRef"
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              multiple
              class="d-none"
              @change="handleImageFiles"
            >
            <VBtn
              variant="outlined"
              prepend-icon="ri-add-line"
              :disabled="draft.images.length >= 10"
              @click="triggerImagePicker"
            >
              Add Images
            </VBtn>
          </div>

          <!-- Product Video -->
          <div class="mb-6">
            <p class="text-body-1 font-weight-medium text-high-emphasis mb-4">Product Video</p>

            <div class="d-flex flex-column flex-sm-row align-sm-start gap-6">
              <div
                v-if="!draft.videoUrl"
                role="button"
                tabindex="0"
                class="product-form__video-box"
                @click="triggerVideoPicker"
                @keydown.enter.prevent="triggerVideoPicker"
                @keydown.space.prevent="triggerVideoPicker"
              >
                <VIcon icon="ri-add-line" size="22" color="medium-emphasis" class="mb-1" aria-hidden="true" />
                <span class="text-body-2 text-medium-emphasis">Add Video</span>
              </div>

              <div v-else class="product-form__video-preview">
                <video :src="draft.videoUrl" controls class="product-form__video-el" />
                <VBtn
                  size="x-small"
                  color="error"
                  variant="tonal"
                  class="mt-2"
                  @click="clearVideo"
                >
                  Remove video
                </VBtn>
              </div>

              <input
                ref="videoInputRef"
                type="file"
                accept="video/mp4"
                class="d-none"
                @change="handleVideoFile"
              >

              <div class="text-body-2 text-medium-emphasis">
                <p class="mb-1">Size: Max 30Mb, resolution should not exceed 1280x1280px</p>
                <p class="mb-1">Duration: 10s-60s</p>
                <p class="mb-1">Format: MP4</p>
                <p class="mb-0">Note: You can publish this listing while the video is being processed. Video will be shown in listing once successfully processed.</p>
              </div>
            </div>
          </div>

          <!-- Description -->
          <div>
            <p class="text-body-1 font-weight-medium text-high-emphasis mb-2">
              Description <span class="text-error">*</span>
            </p>
            <div class="product-form__editor" :class="{ 'product-form__editor--error': Boolean(descriptionError) }">
              <div class="product-form__toolbar">
                <IconBtn size="small" aria-label="Bold" @click="execFormat('bold')">
                  <VIcon icon="ri-bold" size="18" />
                </IconBtn>
                <IconBtn size="small" aria-label="Italic" @click="execFormat('italic')">
                  <VIcon icon="ri-italic" size="18" />
                </IconBtn>
                <IconBtn size="small" aria-label="Underline" @click="execFormat('underline')">
                  <VIcon icon="ri-underline" size="18" />
                </IconBtn>
                <IconBtn size="small" aria-label="Strikethrough" @click="execFormat('strikeThrough')">
                  <VIcon icon="ri-strikethrough" size="18" />
                </IconBtn>
                <VDivider vertical class="mx-1 my-1" />
                <IconBtn size="small" aria-label="Bulleted list" @click="execFormat('insertUnorderedList')">
                  <VIcon icon="ri-list-unordered" size="18" />
                </IconBtn>
                <IconBtn size="small" aria-label="Numbered list" @click="execFormat('insertOrderedList')">
                  <VIcon icon="ri-list-ordered" size="18" />
                </IconBtn>
                <IconBtn size="small" aria-label="Indent" @click="execFormat('indent')">
                  <VIcon icon="ri-indent-increase" size="18" />
                </IconBtn>
                <IconBtn size="small" aria-label="Outdent" @click="execFormat('outdent')">
                  <VIcon icon="ri-indent-decrease" size="18" />
                </IconBtn>
                <VDivider vertical class="mx-1 my-1" />
                <IconBtn size="small" aria-label="Undo" @click="execFormat('undo')">
                  <VIcon icon="ri-arrow-go-back-line" size="18" />
                </IconBtn>
                <IconBtn size="small" aria-label="Redo" @click="execFormat('redo')">
                  <VIcon icon="ri-arrow-go-forward-line" size="18" />
                </IconBtn>
              </div>
              <div
                ref="editorRef"
                contenteditable="true"
                role="textbox"
                aria-multiline="true"
                aria-label="Product description"
                data-placeholder="Description"
                class="product-form__editor-body text-body-1"
                @input="onEditorInput"
              />
            </div>
            <p v-if="descriptionError" class="text-caption text-error mt-1 mb-0">
              {{ descriptionError }}
            </p>
          </div>
        </VCardText>
      </VCard>

      <!-- Product Variant -->
      <VCard class="product-form__card" elevation="0">
        <VCardText class="pa-6">
          <div class="d-flex align-center justify-space-between flex-wrap gap-3">
            <div class="d-flex align-center gap-3">
              <div class="product-form__icon-tile">
                <VIcon icon="ri-shopping-bag-line" size="20" color="primary" aria-hidden="true" />
              </div>
              <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">Product variant</h2>
            </div>
            <VSwitch
              v-model="draft.hasVariants"
              label="Activate Variant"
              hide-details
            />
          </div>

          <VAlert
            v-if="draft.hasVariants"
            type="info"
            variant="tonal"
            icon="ri-information-line"
            class="mt-5"
          >
            You turn on the product variant. After you create the main product, you can set the details for the variant.
          </VAlert>
        </VCardText>
      </VCard>

      <!-- Add-on (shown when Variant is inactive) -->
      <VCard v-if="!draft.hasVariants" class="product-form__card" elevation="0">
        <VCardText class="pa-6">
          <div class="d-flex align-center justify-space-between flex-wrap gap-3 mb-5">
            <div class="d-flex align-center gap-3">
              <div class="product-form__icon-tile">
                <VIcon icon="ri-shopping-bag-line" size="20" color="primary" aria-hidden="true" />
              </div>
              <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">Add-on</h2>
            </div>
            <VBtn variant="outlined" prepend-icon="ri-add-line" @click="addonDialog = true">
              Add Add-Ons
            </VBtn>
          </div>

          <VAlert type="info" variant="tonal" icon="ri-information-line" class="mb-5">
            You can select maximal 10 add-ons product.
          </VAlert>

          <VRow v-if="addonProducts.length">
            <VCol v-for="(item, index) in addonProducts" :key="item.id" cols="12" md="6" lg="4">
              <div class="product-form__mini-card">
                <span class="product-form__badge">{{ index + 1 }}</span>
                <VAvatar rounded size="48" color="grey-50">
                  <VImg v-if="item.image" :src="item.image" :alt="item.name" cover />
                  <VIcon v-else icon="ri-shopping-bag-3-line" />
                </VAvatar>
                <div class="flex-grow-1 min-w-0">
                  <p class="text-body-1 font-weight-medium text-high-emphasis mb-0 text-truncate">{{ item.name }}</p>
                  <p class="text-body-2 text-medium-emphasis mb-0 text-truncate">{{ item.sku }}</p>
                  <p class="text-body-2 text-primary font-weight-medium mb-0">{{ productMoney(item.price) }}</p>
                </div>
                <IconBtn
                  color="error"
                  variant="outlined"
                  size="small"
                  :aria-label="`Remove add-on ${item.name}`"
                  @click="removeAddon(item.id)"
                >
                  <VIcon icon="ri-delete-bin-line" size="18" />
                </IconBtn>
              </div>
            </VCol>
          </VRow>
        </VCardText>
      </VCard>

      <!-- Frequently Purchased Together -->
      <VCard class="product-form__card" elevation="0">
        <VCardText class="pa-6">
          <div class="d-flex align-center justify-space-between flex-wrap gap-3">
            <div class="d-flex align-center gap-3">
              <div class="product-form__icon-tile">
                <VIcon icon="ri-shopping-basket-2-line" size="20" color="primary" aria-hidden="true" />
              </div>
              <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">Frequently Purchased Together</h2>
            </div>
            <VBtn variant="outlined" prepend-icon="ri-add-line" @click="fptDialog = true">
              Add Product
            </VBtn>
          </div>

          <template v-if="fptProducts.length">
            <VAlert type="info" variant="tonal" icon="ri-information-line" class="my-5">
              You can select maximal 10 frequently purchased together products. Drag and drop the product card to adjust the order.
            </VAlert>

            <VRow>
              <VCol
                v-for="(item, index) in fptProducts"
                :key="item.id"
                cols="12"
                md="6"
                lg="4"
              >
                <div
                  draggable="true"
                  class="product-form__mini-card cursor-grab"
                  @dragstart="draggingFptIndex = index"
                  @dragover.prevent
                  @drop.prevent="swapFpt(index)"
                >
                  <span class="product-form__badge">{{ index + 1 }}</span>
                  <VAvatar rounded size="48" color="grey-50">
                    <VImg v-if="item.image" :src="item.image" :alt="item.name" cover />
                    <VIcon v-else icon="ri-shopping-bag-3-line" />
                  </VAvatar>
                  <div class="flex-grow-1 min-w-0">
                    <p class="text-body-1 font-weight-medium text-high-emphasis mb-0 text-truncate">{{ item.name }}</p>
                    <p class="text-body-2 text-medium-emphasis mb-0 text-truncate">{{ item.sku }}</p>
                    <p class="text-body-2 text-primary font-weight-medium mb-0">{{ productMoney(item.price) }}</p>
                  </div>
                  <IconBtn
                    color="error"
                    variant="outlined"
                    size="small"
                    :aria-label="`Remove ${item.name}`"
                    @click="removeFpt(item.id)"
                  >
                    <VIcon icon="ri-delete-bin-line" size="18" />
                  </IconBtn>
                </div>
              </VCol>
            </VRow>
          </template>
        </VCardText>
      </VCard>

      <!-- Price (shown when Variant is inactive) -->
      <VCard v-if="!draft.hasVariants" class="product-form__card" elevation="0">
        <VCardText class="pa-6">
          <div class="d-flex align-center gap-3 mb-6">
            <div class="product-form__icon-tile">
              <VIcon icon="ri-money-dollar-box-line" size="20" color="primary" aria-hidden="true" />
            </div>
            <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">Price</h2>
          </div>

          <VRow>
            <VCol cols="12" md="6">
              <VTextField
                v-model.number="draft.normalPrice"
                label="Normal Price"
                prefix="NT"
                type="number"
                min="0"
                step="0.01"
                :rules="[nonnegative]"
              />
            </VCol>
            <VCol cols="12" md="6">
              <VTextField
                v-model.number="draft.distributorPrice"
                label="Distributor Price"
                prefix="NT"
                type="number"
                min="0"
                step="0.01"
                :rules="[nonnegative]"
              />
            </VCol>
          </VRow>
        </VCardText>
      </VCard>

      <!-- Discount Setting (shown when Variant is inactive) -->
      <VCard v-if="!draft.hasVariants" class="product-form__card" elevation="0">
        <VCardText class="pa-6">
          <div class="d-flex align-center justify-space-between flex-wrap gap-3">
            <div class="d-flex align-center gap-3">
              <div class="product-form__icon-tile">
                <VIcon icon="ri-ticket-line" size="20" color="primary" aria-hidden="true" />
              </div>
              <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">Discount Setting</h2>
            </div>
            <VSwitch
              v-model="draft.discountEnabled"
              label="Normal Price Discount"
              hide-details
            />
          </div>

          <div v-if="draft.discountEnabled" class="d-flex flex-column flex-md-row align-md-center gap-4 mt-6">
            <div class="product-form__normal-price">
              <p class="text-body-2 text-medium-emphasis mb-1">Normal Price</p>
              <p class="text-body-1 font-weight-medium text-primary mb-0">{{ productMoney(Number(draft.normalPrice) || 0) }}</p>
            </div>
            <VDivider vertical class="d-none d-md-block" style="min-height: 44px;" />
            <VTextField
              :model-value="draft.discountPrice"
              label="Discount Price"
              prefix="NT"
              type="number"
              min="0"
              step="0.01"
              class="flex-grow-1"
              @update:model-value="onDiscountPriceInput"
            />
            <span class="text-body-1 text-medium-emphasis align-self-center">Or</span>
            <VTextField
              :model-value="draft.discountPercent"
              label="Discount"
              suffix="%"
              type="number"
              min="0"
              max="100"
              class="flex-grow-1"
              @update:model-value="onDiscountPercentInput"
            />
          </div>
        </VCardText>
      </VCard>

      <!-- Shipping Setting (shown when Variant is inactive) -->
      <VCard v-if="!draft.hasVariants" class="product-form__card" elevation="0">
        <VCardText class="pa-6">
          <div class="d-flex align-center gap-3 mb-6">
            <div class="product-form__icon-tile">
              <VIcon icon="ri-truck-line" size="20" color="primary" aria-hidden="true" />
            </div>
            <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">Shipping Setting</h2>
          </div>

          <div class="d-flex flex-column gap-4">
            <div class="product-form__switch-row">
              <VSwitch v-model="draft.frozenDelivery" hide-details class="me-2">
                <template #label>
                  <span class="text-body-1 text-high-emphasis">Frozen Delivery</span>
                  <span class="text-body-1 text-medium-emphasis ms-2">NT 180</span>
                </template>
              </VSwitch>
            </div>
            <div class="product-form__switch-row">
              <VSwitch v-model="draft.freeDeliveryMinimarket" label="Free Delivery Minimarket" hide-details />
            </div>
          </div>
        </VCardText>
      </VCard>

      <!-- Payment Method Setting -->
      <VCard class="product-form__card" elevation="0">
        <VCardText class="pa-6">
          <div class="d-flex align-center gap-3 mb-5">
            <div class="product-form__icon-tile">
              <VIcon icon="ri-money-dollar-circle-line" size="20" color="primary" aria-hidden="true" />
            </div>
            <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">Payment Method Setting</h2>
          </div>

          <div class="d-flex flex-wrap gap-5">
            <VCheckbox
              v-for="method in paymentOptions"
              :key="method"
              v-model="draft.paymentMethods"
              :label="method"
              :value="method"
              hide-details
              density="compact"
            />
          </div>
        </VCardText>
      </VCard>

      <!-- Settings (shown when Variant is inactive) -->
      <VCard v-if="!draft.hasVariants" class="product-form__card" elevation="0">
        <VCardText class="pa-6">
          <div class="d-flex align-center gap-3 mb-6">
            <div class="product-form__icon-tile">
              <VIcon icon="ri-settings-3-line" size="20" color="primary" aria-hidden="true" />
            </div>
            <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">Settings</h2>
          </div>

          <VRow class="mb-4">
            <VCol cols="12" md="4">
              <VTextField v-model="draft.sku" label="SKU" :rules="[requiredValidator]" />
            </VCol>
            <VCol cols="12" md="4">
              <VTextField v-model.number="draft.onHand" label="Stock on Hand" type="number" min="0" :rules="[nonnegative, wholeNumber]" />
            </VCol>
            <VCol cols="12" md="4">
              <VTextField v-model.number="draft.minOrderTotalPrice" label="Minimum Order (Total Price)" prefix="NT" type="number" min="0" :rules="[nonnegative]" />
            </VCol>
            <VCol cols="12" md="4">
              <VTextField v-model.number="draft.minOrder" label="Minimum Order" type="number" min="0" :rules="[nonnegative, wholeNumber]" />
            </VCol>
            <VCol cols="12" md="4">
              <VTextField v-model.number="draft.maxOrder" label="Maximum Order" type="number" min="0" :rules="[nonnegative, wholeNumber]" />
            </VCol>
            <VCol cols="12" md="4">
              <VTextField v-model.number="draft.productPoint" label="Product Point" type="number" min="0" :rules="[nonnegative, wholeNumber]" />
            </VCol>
          </VRow>

          <p class="text-body-1 font-weight-medium text-high-emphasis mb-3">Point Usage</p>
          <div class="product-form__switch-row mb-5">
            <VSwitch v-model="draft.allowPointUsage" label="Allow using point to purchase this product" hide-details />
          </div>

          <VDivider class="mb-5" />

          <div class="product-form__switch-row">
            <VSwitch v-model="draft.active" label="Active" hide-details />
          </div>
        </VCardText>
      </VCard>
    </div>

    <CategorySelectDialog
      v-model="categoryDialog"
      :category="draft.category"
      :subcategories="draft.subcategories"
      @save="onCategorySave"
    />

    <RelatedProductDialog
      v-model="addonDialog"
      title="Select Add-on Products"
      :products="existingProducts"
      :selected-ids="draft.addonIds"
      :exclude-id="draft.id"
      @save="draft.addonIds = $event"
    />

    <RelatedProductDialog
      v-model="fptDialog"
      title="Select Frequently Purchased Together"
      :products="existingProducts"
      :selected-ids="draft.frequentlyPurchasedIds"
      :exclude-id="draft.id"
      @save="draft.frequentlyPurchasedIds = $event"
    />
  </VForm>
</template>

<style scoped>
.product-form__card {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 12px;
}

.product-form__icon-tile {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 4px;
  background-color: rgba(var(--v-theme-primary), 0.08);
  flex-shrink: 0;
}

.product-form__image-thumb {
  position: relative;
  width: 88px;
  height: 88px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  overflow: hidden;
  cursor: grab;
}

.product-form__image-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.product-form__image-remove {
  position: absolute;
  top: 4px;
  right: 4px;
}

.product-form__video-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 196px;
  height: 190px;
  border: 1px dashed rgba(var(--v-border-color), 0.32);
  border-radius: 8px;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color 150ms cubic-bezier(0.23, 1, 0.32, 1), background-color 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

.product-form__video-box:hover {
  border-color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.04);
}

.product-form__video-preview {
  width: 196px;
  flex-shrink: 0;
}

.product-form__video-el {
  width: 100%;
  height: 150px;
  border-radius: 8px;
  background: #000;
  object-fit: cover;
}

.product-form__editor {
  border: 1px solid rgba(var(--v-border-color), 0.22);
  border-radius: 6px;
  overflow: hidden;
}

.product-form__editor--error {
  border-color: rgb(var(--v-theme-error));
}

.product-form__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background-color: rgba(var(--v-theme-on-surface), 0.02);
}

.product-form__editor-body {
  min-height: 150px;
  padding: 12px 16px;
  outline: none;
}

.product-form__editor-body:empty::before {
  content: attr(data-placeholder);
  color: rgba(var(--v-theme-on-surface), var(--v-disabled-opacity));
  pointer-events: none;
}

.product-form__mini-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 12px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
}

.product-form__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background-color: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  font-size: 0.75rem;
  font-weight: 600;
  flex-shrink: 0;
}

.product-form__normal-price {
  min-width: 160px;
}

.product-form__switch-row {
  padding: 8px 12px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
}

@media (prefers-reduced-motion: reduce) {
  .product-form__video-box {
    transition: none;
  }
}
</style>
