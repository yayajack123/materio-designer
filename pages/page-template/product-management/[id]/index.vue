<script setup lang="ts">
import type { DemoProduct } from '@/composables/useProductManagementDemo'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import ProductForm from '@/components/product/ProductForm.vue'

definePageMeta({ sidebarRoute: 'page-template-product-management' })
useHead({ title: 'Product details' })
const route = useRoute()
const router = useRouter()
const { products } = useProductManagementDemo()
const formRef = ref<InstanceType<typeof ProductForm> | null>(null)
const product = computed(() => products.value.find(item => item.id === route.params.id))

const save = (updated: DemoProduct) => {
  const index = products.value.findIndex(item => item.id === route.params.id)
  if (index === -1) return
  products.value[index] = updated
  router.push({ path: '/page-template/product-management', query: { saved: 'updated' } })
}
</script>

<template>
  <section>
    <UiSectionHeader
      :title="product?.name || 'Product not found'"
      title-class="text-h4"
      :back="{ path: '/page-template/product-management' }"
      description="View and edit product information in this local demo."
      class="mb-6"
    >
      <template #actions>
        <VBtn
          v-if="product"
          variant="outlined"
          to="/page-template/product-management"
          :disabled="formRef?.isSaving"
        >
          Discard
        </VBtn>
        <VBtn
          v-if="product"
          prepend-icon="ri-check-line"
          :loading="formRef?.isSaving"
          :disabled="formRef?.isSaving"
          @click="formRef?.submit()"
        >
          Save
        </VBtn>
      </template>
    </UiSectionHeader>
    <ProductForm v-if="product" ref="formRef" :key="product.id" :product="product" :existing-products="products" @save="save" />
    <VAlert v-else type="warning" variant="tonal">
      This demo product is unavailable. <NuxtLink class="text-primary" to="/page-template/product-management">Back to products</NuxtLink>
    </VAlert>
  </section>
</template>
