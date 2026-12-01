<script setup lang="ts">
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'

definePageMeta({
  sidebarRoute: 'page-template-sports',
  public: true,
})

useHead({
  title: 'Olahraga — Booking Management',
})

const { sports } = useSportsArenaDemo()
</script>

<template>
  <section class="sports-list-page">
    <UiSectionHeader
      title="Olahraga"
      subtitle="Atur data mengenai detail olahraga yang ada di TM Square Batam"
      class="mb-6"
    />

    <VRow v-if="sports.length > 0">
      <VCol
        v-for="sport in sports"
        :key="sport.id"
        cols="12"
        sm="6"
        lg="4"
      >
        <VCard
          :to="{ name: 'page-template-sports-id', params: { id: sport.id } }"
          variant="outlined"
          class="sport-card bg-surface h-100 d-flex flex-column"
          :elevation="0"
        >
          <VCardText class="pa-5 d-flex flex-column gap-4 flex-grow-1">
            <div class="sport-card__media rounded overflow-hidden">
              <img
                :src="sport.bannerImage"
                :alt="`Arena ${sport.name}`"
                class="sport-card__img"
                loading="lazy"
              >
            </div>

            <div class="d-flex align-center justify-space-between gap-3">
              <div class="min-w-0">
                <h2 class="text-h6 font-weight-medium text-high-emphasis text-truncate mb-0">
                  {{ sport.name }}
                </h2>
                <p class="text-caption text-medium-emphasis text-truncate mb-0">
                  {{ sport.arenaName }}
                </p>
              </div>

              <IconBtn
                variant="outlined"
                color="secondary"
                size="small"
                :aria-label="`Lihat detail ${sport.name}`"
                tabindex="-1"
              >
                <VIcon
                  icon="ri-eye-line"
                  size="20"
                  aria-hidden="true"
                />
              </IconBtn>
            </div>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <VCard
      v-else
      variant="outlined"
      class="bg-surface text-center pa-10"
      :elevation="0"
    >
      <VAvatar
        color="secondary"
        variant="tonal"
        size="48"
        class="mb-4"
        aria-hidden="true"
      >
        <VIcon
          icon="ri-basketball-line"
          size="24"
        />
      </VAvatar>
      <h2 class="text-h6 font-weight-medium mb-1">
        Belum ada arena olahraga
      </h2>
      <p class="text-body-2 text-medium-emphasis mb-0">
        Data arena olahraga akan tampil di sini setelah ditambahkan.
      </p>
    </VCard>
  </section>
</template>

<style scoped lang="scss">
.sport-card {
  transition:
    border-color 160ms cubic-bezier(0.23, 1, 0.32, 1),
    transform 160ms cubic-bezier(0.23, 1, 0.32, 1);

  &:focus-visible {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: 2px;
  }

  &:active {
    transform: scale(0.985);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      border-color: rgba(var(--v-theme-primary), 0.56) !important;
      transform: translateY(-2px);
    }
  }
}

.sport-card__media {
  position: relative;
  aspect-ratio: 320 / 197;
  background-color: rgba(var(--v-theme-on-surface), 0.04);
}

.sport-card__img {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}

.min-w-0 {
  min-inline-size: 0;
}

@media (prefers-reduced-motion: reduce) {
  .sport-card {
    transition: none !important;
    transform: none !important;
  }
}
</style>
