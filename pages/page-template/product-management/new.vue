<script setup lang="ts">
import type { DemoProduct } from '@/composables/useProductManagementDemo'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import ProductForm from '@/components/product/ProductForm.vue'

definePageMeta({ sidebarRoute: 'page-template-product-management' })
useHead({ title: 'Add Product' })
const { products } = useProductManagementDemo()
const router = useRouter()
const formRef = ref<InstanceType<typeof ProductForm> | null>(null)

const save = (product: DemoProduct) => {
  products.value.push({ ...product, id: globalThis.crypto.randomUUID() })
  router.push({ path: '/page-template/product-management', query: { saved: 'created' } })
}
</script>

<template>
  <section>
    <UiSectionHeader
      title="Add Product"
      title-class="text-h4"
      :back="{ path: '/page-template/product-management' }"
      description="Complete the form below to save this product data."
      class="mb-6"
    >
      <template #actions>
        <VBtn variant="outlined" to="/page-template/product-management" :disabled="formRef?.isSaving">
          Discard
        </VBtn>
        <VBtn prepend-icon="ri-check-line" :loading="formRef?.isSaving" :disabled="formRef?.isSaving" @click="formRef?.submit()">
          Save
        </VBtn>
      </template>
    </UiSectionHeader>
    <ProductForm ref="formRef" :existing-products="products" @save="save" />
  </section>
</template>
