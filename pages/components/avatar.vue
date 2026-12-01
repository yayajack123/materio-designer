<script setup lang="ts">
import avatar1 from '@images/avatars/avatar-1.png'
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'

definePageMeta({ sidebarRoute: 'components-avatar' })
useHead({ title: 'Avatar' })

const contentModes = ['initials', 'icon', 'image'] as const
const colors = ['primary', 'secondary', 'success', 'info', 'warning', 'error'] as const
const variants = ['tonal', 'flat', 'outlined'] as const
const sizes = [32, 40, 48, 56] as const
const roundedOptions = [
  { title: 'Circle', value: 'circle' },
  { title: 'Rounded', value: 'rounded' },
  { title: 'Large', value: 'lg' },
  { title: 'Square', value: '0' },
] as const

const previewContent = ref<typeof contentModes[number]>('initials')
const previewColor = ref<typeof colors[number]>('primary')
const previewVariant = ref<typeof variants[number]>('flat')
const previewSize = ref<typeof sizes[number]>(40)
const previewRounded = ref<typeof roundedOptions[number]['value']>('circle')

const previewDirty = computed(() =>
  previewContent.value !== 'initials'
  || previewColor.value !== 'primary'
  || previewVariant.value !== 'flat'
  || previewSize.value !== 40
  || previewRounded.value !== 'circle',
)

const resetPreview = () => {
  previewContent.value = 'initials'
  previewColor.value = 'primary'
  previewVariant.value = 'flat'
  previewSize.value = 40
  previewRounded.value = 'circle'
}

const previewCode = computed(() => {
  const attrs = [
    previewContent.value !== 'image' ? `color="${previewColor.value}"` : '',
    previewContent.value !== 'image' && previewVariant.value !== 'flat' ? `variant="${previewVariant.value}"` : '',
    previewSize.value !== 40 ? `:size="${previewSize.value}"` : '',
    previewRounded.value !== 'circle' ? `rounded="${previewRounded.value}"` : '',
    previewContent.value === 'icon' ? 'icon="ri-user-line"' : '',
    previewContent.value === 'image' ? 'image="/images/avatars/avatar-1.png"' : '',
    'aria-label="Alex Morgan"',
  ].filter(Boolean)

  if (previewContent.value === 'initials')
    return `<VAvatar ${attrs.join(' ')}>AM</VAvatar>`

  return `<VAvatar ${attrs.join(' ')} />`
})

const api = [
  { name: 'size', type: 'string | number', description: 'Set the avatar dimensions.' },
  { name: 'color / rounded', type: 'string | boolean', description: 'Set a theme color and shape.' },
  { name: 'image / icon', type: 'string', description: 'Display an image or icon. Initials can be supplied in the default slot.' },
]
const accessibility = ['Provide an accessible name when the avatar identifies a person.', 'Hide decorative avatars from assistive technology when adjacent text already identifies the person.', 'Provide a meaningful fallback when an image is unavailable.']
</script>

<template>
  <BaseComponentDoc
    title="Avatar"
    description="Represent a person or account with an image, initials, or icon."
    component-name="VAvatar"
    source="components/design-system/DesignSystemShowcase.vue"
    overview="Use avatars to identify people."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <VAvatar
        :color="previewContent === 'image' ? undefined : previewColor"
        :variant="previewContent === 'image' ? undefined : previewVariant"
        :size="previewSize"
        :rounded="previewRounded === 'circle' ? undefined : previewRounded"
        aria-label="Alex Morgan"
      >
        <VImg
          v-if="previewContent === 'image'"
          :src="avatar1"
          alt="Alex Morgan"
          cover
        />
        <VIcon
          v-else-if="previewContent === 'icon'"
          icon="ri-user-line"
        />
        <template v-else>
          AM
        </template>
      </VAvatar>
    </template>
    <template #preview-controls>
      <VSelect v-model="previewContent" label="Content" :items="contentModes" hide-details />
      <VSelect v-model="previewColor" label="Color" :items="colors" :disabled="previewContent === 'image'" hide-details />
      <VSelect v-model="previewVariant" label="Variant" :items="variants" :disabled="previewContent === 'image'" hide-details />
      <VSelect v-model="previewSize" label="Size" :items="sizes" hide-details />
      <VSelect v-model="previewRounded" label="Rounded" :items="roundedOptions" item-title="title" item-value="value" hide-details />
    </template>
    <template #variants><div class="d-flex align-center flex-wrap gap-4"><VAvatar size="32" color="primary" aria-label="Alex Morgan">AM</VAvatar><VAvatar size="48" color="secondary" aria-label="Alex Morgan">AM</VAvatar><VAvatar color="info" icon="ri-user-line" aria-label="User" /></div></template>
    <template #states><VAvatar color="secondary" icon="ri-user-line" aria-label="User image unavailable" /><p class="text-body-2 text-medium-emphasis mt-4 mb-0">Use initials or an icon when no image is available.</p></template>
  </BaseComponentDoc>
</template>
