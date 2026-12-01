<script setup lang="ts">
import NewsForm from '@/components/news/NewsForm.vue'
import type { NewsDraft } from '@/utils/newsTemplate'
definePageMeta({ sidebarRoute: 'page-template-news' })
useHead({ title: 'Edit news' })
const route = useRoute()
const { categories, getNews, saveNews } = useNewsTemplateDemo()
const item = computed(() => getNews(String(route.params.id)))
const save = (draft: NewsDraft) => { saveNews(draft, String(route.params.id)); return navigateTo({ name: 'page-template-news' }) }
</script>

<template><NewsForm v-if="item" :key="item.id" :item="item" :categories="categories" @save="save" /><VAlert v-else type="warning" variant="tonal" title="News not found"><p class="mb-4">This news item is unavailable in the current demo session.</p><VBtn :to="{ name: 'page-template-news' }" variant="outlined">Back to news</VBtn></VAlert></template>
