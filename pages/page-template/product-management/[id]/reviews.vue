<script setup lang="ts">
import type { ProductReview } from '@/composables/useProductManagementDemo'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import { requiredValidator } from '@core/utils/validators'

definePageMeta({ sidebarRoute: 'page-template-product-management' })
useHead({ title: 'Product ratings and reviews' })
const route = useRoute()
const { products, reviews } = useProductManagementDemo()
const product = computed(() => products.value.find(item => item.id === route.params.id))
const productReviews = computed(() => reviews.value.filter(item => item.productId === route.params.id))
const rating = ref<number | null>(null)
const withMedia = ref(false)
const page = ref(1)
const pageSize = ref(5)
const filtered = computed(() => productReviews.value.filter(item => (!rating.value || item.rating === rating.value) && (!withMedia.value || item.media.length)))
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const visible = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value))
const average = computed(() => productReviews.value.length ? (productReviews.value.reduce((sum, item) => sum + item.rating, 0) / productReviews.value.length).toFixed(1) : '—')
watch([rating, withMedia, pageSize], () => { page.value = 1 })
const replyDialog = ref(false)
const selectedReview = ref<ProductReview | null>(null)
const reply = ref('')
const replyForm = ref()
const deleting = ref<ProductReview | null>(null)
const deleteDialog = ref(false)
const mediaDialog = ref(false)
const selectedMedia = ref('')
const snackbar = ref(false)
const feedback = ref('')
const showFeedback = (message: string) => { feedback.value = message; snackbar.value = true }
const openReply = (review: ProductReview) => { selectedReview.value = review; reply.value = review.reply; replyDialog.value = true }
const saveReply = async () => {
  const result = await replyForm.value?.validate()
  if (!result?.valid || !reply.value.trim() || !selectedReview.value) return
  const existing = Boolean(selectedReview.value.reply)
  selectedReview.value.reply = reply.value.trim()
  replyDialog.value = false
  showFeedback(`Reply ${existing ? 'updated' : 'added'} in this demo.`)
}
const removeReply = () => {
  if (!deleting.value) return
  deleting.value.reply = ''
  deleteDialog.value = false
  deleting.value = null
  showFeedback('Reply deleted from this demo.')
}
const displayDate = (value: string) => new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Taipei' }).format(new Date(`${value}T00:00:00+08:00`))
</script>

<template>
  <section>
    <UiSectionHeader title="Rating & reviews" title-class="text-h4" :back="{ path: '/page-template/product-management' }" description="Review customer feedback and manage demo replies." class="mb-6" />
    <VAlert v-if="!product" type="warning" variant="tonal">This demo product is unavailable. <NuxtLink to="/page-template/product-management" class="text-primary">Back to products</NuxtLink></VAlert>
    <template v-else>
      <p class="text-body-2 text-medium-emphasis mb-4">Sample reviews and media from the design reference. Replies are saved only for this demo session.</p>
      <VRow>
        <VCol cols="12" lg="8" class="review-column">
          <VCard>
            <VCardText>
              <div class="d-flex align-center justify-space-between flex-wrap gap-4 mb-6">
                <h2 class="text-h5 mb-0">History review &amp; ratings</h2>
                <div class="d-flex align-center flex-wrap gap-4 review-filters">
                  <VSelect v-model="rating" :items="[5, 4, 3, 2, 1].map(value => ({ title: `${value} stars`, value }))" label="Rating" clearable hide-details density="compact" class="rating-filter" />
                  <VCheckbox v-model="withMedia" label="With media" hide-details density="compact" />
                </div>
              </div>
              <template v-if="visible.length">
                <article v-for="(review, index) in visible" :key="review.id" :class="{ 'border-t pt-6 mt-6': index > 0 }" :aria-label="`Review by ${review.name}`">
                  <div class="d-flex align-center justify-space-between flex-wrap gap-3 mb-2">
                    <div class="d-flex align-center gap-2"><VAvatar :image="review.avatar" size="24" /><span class="text-body-2 font-weight-medium text-high-emphasis">{{ review.name }}</span></div>
                    <VBtn v-if="!review.reply" variant="outlined" size="small" prepend-icon="ri-reply-line" :aria-label="`Reply to ${review.name}`" @click="openReply(review)">Reply review</VBtn>
                  </div>
                  <div class="d-flex align-center flex-wrap gap-2 mb-2"><VRating :model-value="review.rating" readonly density="compact" size="16" color="warning" active-color="warning" :aria-label="`${review.rating} out of 5 stars`" /><span class="text-body-2 text-medium-emphasis">{{ displayDate(review.date) }}</span></div>
                  <p class="text-body-2 text-high-emphasis mb-0">{{ review.text }}</p>
                  <div v-if="review.media.length" class="d-flex flex-wrap gap-2 mt-4">
                    <VBtn v-for="(src, mediaIndex) in review.media" :key="`${review.id}-${mediaIndex}`" variant="text" class="review-media pa-0 rounded" :aria-label="`View photo ${mediaIndex + 1} from ${review.name}`" @click="selectedMedia = src; mediaDialog = true"><VImg :src="src" :alt="`Review photo ${mediaIndex + 1}`" width="104" height="104" cover /></VBtn>
                  </div>
                  <div v-if="review.reply" class="bg-grey-50 border rounded pa-4 mt-4">
                    <p class="text-body-2 font-weight-medium text-high-emphasis mb-2">Store admin <span class="font-weight-regular text-medium-emphasis">· Demo reply</span></p>
                    <p class="text-body-2 mb-4 reply-content">{{ review.reply }}</p>
                    <div class="d-flex flex-wrap gap-3">
                      <VBtn variant="outlined" size="small" prepend-icon="ri-pencil-line" :aria-label="`Edit reply to ${review.name}`" @click="openReply(review)">Edit</VBtn>
                      <VBtn color="error" variant="outlined" size="small" prepend-icon="ri-delete-bin-line" :aria-label="`Delete reply to ${review.name}`" @click="deleting = review; deleteDialog = true">Delete</VBtn>
                    </div>
                  </div>
                </article>
              </template>
              <div v-else class="py-8 text-center">
                <p class="text-body-1 mb-2">{{ productReviews.length ? 'No reviews match these filters.' : 'No reviews for this product yet.' }}</p>
                <VBtn v-if="rating || withMedia" variant="text" @click="rating = null; withMedia = false">Reset filters</VBtn>
              </div>
            </VCardText>
            <VDivider />
            <div class="d-flex align-center justify-end flex-wrap gap-4 pa-4">
              <VSelect v-model="pageSize" :items="[5, 10, 20]" label="Reviews per page" hide-details density="compact" class="review-page-size" />
              <span class="text-body-2 text-medium-emphasis">{{ filtered.length ? (page - 1) * pageSize + 1 : 0 }}–{{ Math.min(page * pageSize, filtered.length) }} of {{ filtered.length }}</span>
              <VPagination v-model="page" :length="pageCount" :total-visible="3" aria-label="Review pagination" />
            </div>
          </VCard>
        </VCol>
        <VCol cols="12" lg="4" class="review-summary-column">
          <VCard>
            <VCardText>
              <NuxtLink :to="`/page-template/product-management/${product.id}`" class="d-flex align-center gap-3 border rounded pa-3 text-decoration-none text-high-emphasis mb-6">
                <VAvatar rounded size="56" color="grey-50"><VImg v-if="product.image" :src="product.image" :alt="product.name" cover /><VIcon v-else icon="ri-shopping-bag-3-line" /></VAvatar>
                <div><h2 class="text-body-1 font-weight-medium mb-1">{{ product.name }}</h2><p class="text-body-2 text-medium-emphasis mb-0">{{ product.sku }}</p></div>
              </NuxtLink>
              <VDivider class="mb-6" />
              <div class="d-flex align-center gap-3 border rounded pa-3 mb-6"><VIcon icon="ri-star-fill" color="primary" size="32" /><div><p class="text-body-2 text-medium-emphasis mb-1">Rating summary</p><p class="text-h5 mb-0">{{ average }} / 5</p></div></div>
              <dl class="text-body-1"><dt class="text-body-2 text-medium-emphasis mb-2">Total reviews</dt><dd class="mb-6">{{ productReviews.length }}</dd><dt class="text-body-2 text-medium-emphasis mb-2">Total orders</dt><dd>{{ product.orders }} <span class="text-body-2 text-medium-emphasis">(demo)</span></dd></dl>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>
    </template>
    <VDialog v-model="replyDialog" aria-labelledby="reply-review-title">
      <VForm ref="replyForm" @submit.prevent="saveReply">
        <VCard><DialogCloseBtn @click="replyDialog = false" /><VCardTitle id="reply-review-title">{{ selectedReview?.reply ? 'Edit reply' : 'Reply review' }}</VCardTitle>
          <VCardText><p class="text-body-2 text-medium-emphasis mb-4">Reply to {{ selectedReview?.name }}. This is a local demo.</p><VTextarea v-model="reply" label="Your reply" :rules="[requiredValidator, value => Boolean(value?.trim()) || 'Enter a reply.']" :rows="4" maxlength="2000" counter auto-grow /></VCardText><VCardActions><VBtn color="secondary" variant="outlined" @click="replyDialog = false">Cancel</VBtn><VBtn type="submit">Save reply</VBtn></VCardActions>
        </VCard>
      </VForm>
    </VDialog>
    <VDialog v-model="deleteDialog" aria-labelledby="delete-reply-title"><VCard><DialogCloseBtn @click="deleteDialog = false" /><VCardTitle id="delete-reply-title">Delete reply?</VCardTitle><VCardText>Delete the demo reply to {{ deleting?.name }}? The customer's review will remain.</VCardText><VCardActions><VBtn color="secondary" variant="outlined" @click="deleteDialog = false">Cancel</VBtn><VBtn color="error" @click="removeReply">Delete reply</VBtn></VCardActions></VCard></VDialog>
    <VDialog v-model="mediaDialog" aria-labelledby="review-photo-title"><VCard><DialogCloseBtn @click="mediaDialog = false" /><VCardTitle id="review-photo-title">Review photo</VCardTitle><VCardText><VImg :src="selectedMedia" alt="Customer review photo" max-height="500" contain /></VCardText><VCardActions><VBtn @click="mediaDialog = false">Close</VBtn></VCardActions></VCard></VDialog>
    <VSnackbar v-model="snackbar" color="success" :timeout="3500">{{ feedback }}<template #actions><VBtn color="white" variant="text" @click="snackbar = false">Close</VBtn></template></VSnackbar>
  </section>
</template>

<style scoped>
.rating-filter { inline-size: 160px; }
.review-page-size { flex: 0 1 160px; }
.review-filters, .review-column, .review-summary-column { min-inline-size: 0; }
.review-media { inline-size: 104px; block-size: 104px; min-inline-size: 104px; }
.reply-content { white-space: pre-wrap; overflow-wrap: anywhere; }
@media (max-width: 1279px) { .review-summary-column { order: -1; } }
</style>
