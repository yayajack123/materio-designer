<script setup lang="ts">
import avatar1 from '@images/avatars/avatar-1.png'
import avatar2 from '@images/avatars/avatar-2.png'
import avatar3 from '@images/avatars/avatar-3.png'
import avatar4 from '@images/avatars/avatar-4.png'
import avatar5 from '@images/avatars/avatar-5.png'
import BaseComponentDoc from '@/components/design-system/BaseComponentDoc.vue'
import UiAvatarGroup from '@/components/ui/UiAvatarGroup.vue'

definePageMeta({ sidebarRoute: 'components-avatar' })
useHead({ title: 'Avatar' })

const contentModes = ['initials', 'icon', 'image'] as const
const colors = ['primary', 'secondary', 'success', 'info', 'warning', 'error'] as const
const variants = ['tonal', 'flat', 'outlined'] as const
const sizes = [32, 34, 40, 48, 56] as const
const maxOptions = [0, 1, 2, 3, 4, 5]
const members = [
  { id: 1, name: 'Ari Putra' },
  { id: 2, name: 'Bella Santoso' },
  { id: 3, name: 'Citra Wijaya' },
  { id: 4, name: 'Dina Rahman' },
  { id: 5, name: 'Eka Pratama' },
]
const memberImages = [avatar1, avatar2, avatar3, avatar4, avatar5]
const previewMode = ref<'single' | 'group'>('single')
const previewMax = ref(3)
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
const previewMembers = computed(() => members.map((member, index) => ({
  ...member,
  image: previewContent.value === 'image' ? memberImages[index] : undefined,
  icon: previewContent.value === 'icon' ? 'ri-user-line' : undefined,
})))

const previewDirty = computed(() =>
  previewMode.value !== 'single'
  || previewMax.value !== 3
  || previewContent.value !== 'initials'
  || previewColor.value !== 'primary'
  || previewVariant.value !== 'flat'
  || previewSize.value !== 40
  || previewRounded.value !== 'circle',
)

const resetPreview = () => {
  previewMode.value = 'single'
  previewMax.value = 3
  previewContent.value = 'initials'
  previewColor.value = 'primary'
  previewVariant.value = 'flat'
  previewSize.value = 40
  previewRounded.value = 'circle'
}

const previewCode = computed(() => {
  if (previewMode.value === 'group') {
    const images = previewContent.value === 'image'
    const imageImports = images
      ? members.map(({ id }) => `import avatar${id} from '@images/avatars/avatar-${id}.png'`)
      : []
    const memberLines = members.map(({ id, name }) => {
      const content = images ? `, image: avatar${id}` : previewContent.value === 'icon' ? ", icon: 'ri-user-line'" : ''
      return `  { id: ${id}, name: '${name}'${content} },`
    })

    return [
      '<script setup lang="ts">',
      "import UiAvatarGroup from '@/components/ui/UiAvatarGroup.vue'",
      ...imageImports,
      '',
      'const members = [',
      ...memberLines,
      ']',
      '<\/script>',
      '',
      '<template>',
      `  <UiAvatarGroup :members="members" :max="${previewMax.value}" :size="${previewSize.value}" label="Students" />`,
      '</template>',
    ].join('\n')
  }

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
  { name: 'members (UiAvatarGroup)', type: 'AvatarGroupMember[]', description: 'Provide an ID and name for each person. Initials, icon, image, and color are optional.' },
  { name: 'max (UiAvatarGroup)', type: 'number', description: 'Maximum individual avatars. Defaults to 3. The +N counter shows the rest. Set 0 to show only the count.' },
  { name: 'label (UiAvatarGroup)', type: 'string', description: 'Accessible label for the group, such as Students or Teachers.' },
]
const accessibility = ['Provide an accessible name when the avatar identifies a person.', 'Hide decorative avatars from assistive technology when adjacent text already identifies the person.', 'Provide a meaningful fallback when an image is unavailable.', 'In Avatar Group, hover or focus an initials avatar to see the member’s full name.']
</script>

<template>
  <BaseComponentDoc
    title="Avatar"
    description="Represent one person with an avatar, or show several people in a group with an overflow count."
    component-name="VAvatar / UiAvatarGroup"
    source="components/ui/UiAvatarGroup.vue"
    overview="Use a group when space limits how many people you can show."
    :usage="previewCode"
    :api="api"
    :accessibility="accessibility"
    :preview-dirty="previewDirty"
    @reset-preview="resetPreview"
  >
    <template #preview>
      <UiAvatarGroup v-if="previewMode === 'group'" :members="previewMembers" :max="previewMax" :size="previewSize" label="Students" />
      <VAvatar
        v-else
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
      <VSelect v-model="previewMode" label="Mode" :items="[{ title: 'Single', value: 'single' }, { title: 'Group', value: 'group' }]" hide-details />
      <VSelect v-model="previewContent" label="Content" :items="contentModes" hide-details />
      <VSelect v-if="previewMode === 'group'" v-model="previewMax" label="Maximum visible avatars" :items="maxOptions" hide-details />
      <template v-else>
        <VSelect v-model="previewColor" label="Color" :items="colors" :disabled="previewContent === 'image'" hide-details />
        <VSelect v-model="previewVariant" label="Variant" :items="variants" :disabled="previewContent === 'image'" hide-details />
        <VSelect v-model="previewRounded" label="Rounded" :items="roundedOptions" item-title="title" item-value="value" hide-details />
      </template>
      <VSelect v-model="previewSize" label="Size" :items="sizes" hide-details />
    </template>
    <template #variants>
      <div class="d-flex flex-column gap-4">
        <div class="d-flex align-center flex-wrap gap-4"><VAvatar size="32" color="primary" aria-label="Alex Morgan">AM</VAvatar><VAvatar size="48" color="secondary" aria-label="Alex Morgan">AM</VAvatar><VAvatar color="info" icon="ri-user-line" aria-label="User" /></div>
        <UiAvatarGroup :members="members" label="Students" />
      </div>
    </template>
    <template #states><VAvatar color="secondary" icon="ri-user-line" aria-label="User image unavailable" /><p class="text-body-2 text-medium-emphasis mt-4 mb-0">Use initials or an icon when no image is available.</p></template>
  </BaseComponentDoc>
</template>
