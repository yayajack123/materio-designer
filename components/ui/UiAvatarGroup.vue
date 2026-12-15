<script setup lang="ts">
import { avatarText } from '@core/utils/formatters'

export interface AvatarGroupMember {
  id: string | number
  name: string
  initials?: string
  image?: string
  icon?: string
  color?: string
}

const props = withDefaults(defineProps<{
  members: readonly AvatarGroupMember[]
  max?: number
  size?: number
  label?: string
}>(), { max: 3, size: 34, label: 'Avatar group' })

const limit = computed(() => Number.isFinite(props.max) ? Math.max(0, Math.floor(props.max)) : 3)
const visible = computed(() => props.members.slice(0, limit.value))
const remaining = computed(() => props.members.length - visible.value.length)
</script>

<template>
  <ul v-if="members.length" class="avatar-group" role="list" :aria-label="label" :style="{ '--avatar-group-size': `${size}px` }">
    <li v-for="(member, index) in visible" :key="member.id" :style="{ zIndex: visible.length - index }">
      <VAvatar
        :size="size"
        :color="member.color || 'background'"
        :variant="member.color ? 'tonal' : 'flat'"
        :tabindex="member.image || member.icon ? undefined : 0"
        class="avatar-group__avatar"
      >
        <VTooltip v-if="!member.image && !member.icon" activator="parent" location="top" open-on-focus>
          {{ member.name }}
        </VTooltip>
        <span class="d-sr-only">{{ member.name }}</span>
        <VIcon v-if="member.icon && !member.image" :icon="member.icon" aria-hidden="true" />
        <span v-else class="text-caption font-weight-medium" aria-hidden="true">
          {{ member.initials || avatarText(member.name) }}
        </span>
        <VImg v-if="member.image" :src="member.image" alt="" cover class="avatar-group__image" />
      </VAvatar>
    </li>
    <li v-if="remaining">
      <VAvatar :size="size" color="background" class="avatar-group__avatar avatar-group__counter">
        <span class="d-sr-only">{{ remaining }} more {{ remaining === 1 ? 'person' : 'people' }}</span>
        <span class="text-caption font-weight-medium" aria-hidden="true">+{{ remaining }}</span>
      </VAvatar>
    </li>
  </ul>
</template>

<style scoped>
.avatar-group {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  isolation: isolate;
  max-inline-size: 100%;
  padding: 0;
  margin: 0;
  list-style: none;
}

.avatar-group > li {
  position: relative;
}

.avatar-group > li + li {
  margin-inline-start: -10px;
}

.avatar-group__avatar {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.avatar-group__avatar:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: -2px;
}

.avatar-group__avatar.v-avatar--variant-tonal {
  background-color: rgb(var(--v-theme-surface));
}

.avatar-group__image {
  position: absolute;
  inset: 0;
}

.avatar-group__counter {
  inline-size: auto !important;
  min-inline-size: var(--avatar-group-size);
  padding-inline: 9px;
}
</style>
