<script setup lang="ts">
import type { DemoProduct, ProductVariant, VariantAddonSetting } from '@/composables/useProductManagementDemo'
import { productMoney } from '@/composables/useProductManagementDemo'
import RelatedProductDialog from '@/components/product/RelatedProductDialog.vue'

const props = defineProps<{
  modelValue: boolean
  variant: ProductVariant | null
  allProducts: DemoProduct[]
  excludeProductId?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'save': [payload: {
    variantId: string
    minOrderTotalPrice: number | null
    minOrder: number
    maxOrder: number
    allowPointUsage: boolean
    addons: VariantAddonSetting[]
  }]
}>()

const minOrderTotalPrice = ref<number | null>(null)
const minOrder = ref<number>(1)
const maxOrder = ref<number>(10)
const allowPointUsage = ref(false)
const draftAddons = ref<VariantAddonSetting[]>([])
const addonDialog = ref(false)

watch(
  () => [props.modelValue, props.variant] as const,
  ([open, current]) => {
    if (!open || !current) return
    minOrderTotalPrice.value = current.minOrderTotalPrice ?? null
    minOrder.value = current.minOrder ?? 1
    maxOrder.value = current.maxOrder ?? 10
    allowPointUsage.value = Boolean(current.allowPointUsage)
    draftAddons.value = (current.addons ?? []).map(item => ({ ...item }))
  },
  { immediate: true },
)

const findProduct = (productId: string) => props.allProducts.find(item => item.id === productId)

const selectedAddonIds = computed(() => draftAddons.value.map(item => item.productId))

const handleAddonsSave = (ids: string[]) => {
  const existingMap = new Map(draftAddons.value.map(item => [item.productId, item]))
  draftAddons.value = ids.map(id => {
    const existing = existingMap.get(id)
    if (existing) return existing
    const product = findProduct(id)
    return {
      productId: id,
      price: product ? product.price : 0,
      maxQty: 1,
    }
  })
}

const removeAddon = (productId: string) => {
  draftAddons.value = draftAddons.value.filter(item => item.productId !== productId)
}

const resetAddon = (addon: VariantAddonSetting) => {
  const product = findProduct(addon.productId)
  addon.price = product ? product.price : 0
  addon.maxQty = 1
}

const close = () => emit('update:modelValue', false)

const saveChanges = () => {
  if (!props.variant) return
  emit('save', {
    variantId: props.variant.id,
    minOrderTotalPrice: minOrderTotalPrice.value !== null && String(minOrderTotalPrice.value) !== ''
      ? Math.max(0, Number(minOrderTotalPrice.value) || 0)
      : null,
    minOrder: Math.max(0, Math.floor(Number(minOrder.value) || 0)),
    maxOrder: Math.max(0, Math.floor(Number(maxOrder.value) || 0)),
    allowPointUsage: allowPointUsage.value,
    addons: draftAddons.value.map(item => ({
      productId: item.productId,
      price: Math.max(0, Number(item.price) || 0),
      maxQty: Math.max(1, Math.floor(Number(item.maxQty) || 1)),
    })),
  })
  close()
}
</script>

<template>
  <VNavigationDrawer
    :model-value="modelValue"
    location="right"
    temporary
    :width="480"
    class="variant-advanced-drawer"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="d-flex flex-column h-100">
      <!-- Header -->
      <div class="d-flex align-start justify-space-between gap-3 pa-6 pb-4">
        <div>
          <h2 class="text-h5 font-weight-medium text-high-emphasis mb-1">
            {{ variant?.name || 'Variant' }}
          </h2>
          <p class="text-body-2 text-medium-emphasis mb-0">
            Variant Advanced Settings
          </p>
        </div>
        <IconBtn aria-label="Close variant advanced settings" @click="close">
          <VIcon icon="ri-close-line" />
        </IconBtn>
      </div>

      <VDivider />

      <!-- Body -->
      <div class="flex-grow-1 overflow-y-auto pa-6 d-flex flex-column gap-6">
        <!-- Order Rules -->
        <div>
          <h3 class="text-body-1 font-weight-medium text-high-emphasis mb-4">
            Order Rules
          </h3>
          <VRow>
            <VCol cols="12">
              <VTextField
                v-model="minOrderTotalPrice"
                label="Min. Total Order"
                prefix="NT"
                type="number"
                min="0"
                step="0.01"
                placeholder="180"
              />
            </VCol>
            <VCol cols="12" sm="6">
              <VTextField
                v-model.number="minOrder"
                label="Min. Order Qty"
                type="number"
                min="0"
                step="1"
              />
            </VCol>
            <VCol cols="12" sm="6">
              <VTextField
                v-model.number="maxOrder"
                label="Max. Order Qty"
                type="number"
                min="0"
                step="1"
              />
            </VCol>
          </VRow>
        </div>

        <VDivider />

        <!-- Point Usage -->
        <div>
          <h3 class="text-body-1 font-weight-medium text-high-emphasis mb-3">
            Point Usage
          </h3>
          <div class="border rounded-lg px-4 py-2">
            <VSwitch
              v-model="allowPointUsage"
              label="Allow using point to purchase this variant"
              hide-details
            />
          </div>
        </div>

        <VDivider />

        <!-- Add-ons -->
        <div>
          <div class="d-flex align-center justify-space-between gap-3 mb-4">
            <h3 class="text-body-1 font-weight-medium text-high-emphasis mb-0">
              Add-ons ({{ draftAddons.length }})
            </h3>
            <VBtn
              variant="outlined"
              size="small"
              prepend-icon="ri-add-line"
              @click="addonDialog = true"
            >
              Add Add-Ons
            </VBtn>
          </div>

          <div v-if="!draftAddons.length" class="border rounded-lg pa-4 text-body-2 text-medium-emphasis">
            No add-on products selected for this variant.
          </div>

          <div v-else class="d-flex flex-column gap-4">
            <div
              v-for="addon in draftAddons"
              :key="addon.productId"
              class="border rounded-lg pa-4 d-flex flex-column gap-3"
            >
              <template v-if="findProduct(addon.productId)">
                <div class="d-flex align-center justify-space-between gap-3">
                  <div class="d-flex align-center gap-3 min-w-0">
                    <VImg
                      :src="findProduct(addon.productId)!.image"
                      :alt="findProduct(addon.productId)!.name"
                      width="44"
                      height="44"
                      cover
                      class="rounded flex-shrink-0"
                    />
                    <div class="min-w-0">
                      <div class="text-body-1 font-weight-medium text-high-emphasis text-truncate">
                        {{ findProduct(addon.productId)!.name }}
                      </div>
                      <div class="text-body-2 text-medium-emphasis text-truncate">
                        {{ findProduct(addon.productId)!.category }} · {{ findProduct(addon.productId)!.sku }}
                      </div>
                    </div>
                  </div>
                  <div class="d-flex align-center gap-2 flex-shrink-0">
                    <VChip
                      v-if="!findProduct(addon.productId)!.active"
                      size="small"
                      color="secondary"
                      variant="tonal"
                    >
                      Inactive
                    </VChip>
                    <VBtn
                      icon="ri-delete-bin-line"
                      variant="outlined"
                      color="error"
                      size="small"
                      class="action-btn"
                      :aria-label="`Remove add-on ${findProduct(addon.productId)!.name}`"
                      @click="removeAddon(addon.productId)"
                    />
                  </div>
                </div>

                <template v-if="findProduct(addon.productId)!.active">
                  <VRow align="start">
                    <VCol cols="12" sm="5">
                      <VTextField
                        v-model.number="addon.price"
                        label="Price"
                        prefix="NT"
                        type="number"
                        min="0"
                        step="0.01"
                        hint="Customize the price based on your needs"
                        persistent-hint
                      />
                    </VCol>
                    <VCol cols="12" sm="4">
                      <VTextField
                        v-model.number="addon.maxQty"
                        label="Max Qty"
                        type="number"
                        min="1"
                        step="1"
                        hint="Max qty ordered by customer"
                        persistent-hint
                      />
                    </VCol>
                    <VCol cols="12" sm="3" class="d-flex align-center justify-sm-end pt-sm-3">
                      <VBtn variant="text" size="small" @click="resetAddon(addon)">
                        Reset
                      </VBtn>
                    </VCol>
                  </VRow>
                </template>

                <template v-else>
                  <div class="d-flex gap-6 text-body-2">
                    <div>
                      <div class="text-medium-emphasis">Price</div>
                      <div class="text-high-emphasis font-weight-medium">{{ productMoney(addon.price) }}</div>
                    </div>
                    <div>
                      <div class="text-medium-emphasis">Max QTY</div>
                      <div class="text-high-emphasis font-weight-medium">{{ addon.maxQty }}</div>
                    </div>
                  </div>
                  <VAlert type="info" variant="tonal" density="compact" icon="ri-information-line">
                    Activate this product via add-ons menu
                  </VAlert>
                </template>
              </template>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <VDivider />
      <div class="pa-4 px-6 d-flex justify-end gap-3">
        <VBtn variant="outlined" color="secondary" @click="close">
          Close
        </VBtn>
        <VBtn color="primary" @click="saveChanges">
          Save Changes
        </VBtn>
      </div>
    </div>

    <RelatedProductDialog
      v-model="addonDialog"
      title="Add-ons"
      :products="allProducts"
      :selected-ids="selectedAddonIds"
      :exclude-id="excludeProductId"
      @save="handleAddonsSave"
    />
  </VNavigationDrawer>
</template>

<style scoped>
.variant-advanced-drawer {
  max-inline-size: 100vw;
}
</style>
