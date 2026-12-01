<script setup lang="ts">
import NewsForm from '@/components/news/NewsForm.vue'
import type { NewsDraft } from '@/utils/newsTemplate'
definePageMeta({ sidebarRoute: 'page-template-news' })
useHead({ title: 'Add news' })
const { categories, saveNews } = useNewsTemplateDemo()
const save = (draft: NewsDraft) => { saveNews(draft); return navigateTo({ name: 'page-template-news' }) }
</script>

<template><NewsForm :categories="categories" @save="save" /></template>
