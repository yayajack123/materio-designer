<script setup lang="ts">
import { formatFullPhone, type MemberRecord } from '@/utils/membershipTemplate'

const props = defineProps<{
  member: MemberRecord
}>()

const emit = defineEmits<{
  (e: 'copy', label: string, value: string): void
  (e: 'open-toggle-status'): void
  (e: 'open-referral-code'): void
  (e: 'open-oddo-id'): void
  (e: 'open-phone'): void
  (e: 'open-role'): void
  (e: 'open-password'): void
}>()

const basicInfoRows = computed(() => {
  const rows: Array<{ label: string; value: string; copyable?: boolean }> = [
    { label: 'ODDO Member ID', value: props.member.oddoMemberId, copyable: true },
    { label: 'Customer ID', value: props.member.customerId, copyable: true },
    { label: 'Platform', value: props.member.platform },
    { label: 'Role', value: props.member.role },
  ]

  if (props.member.role === 'Reseller')
    rows.push({ label: 'Reseller ID', value: props.member.resellerId || '' })

  if (props.member.role === 'Distributor')
    rows.push({ label: 'Company name', value: props.member.companyName || '' })

  rows.push(
    { label: 'Name', value: props.member.name },
    { label: 'Phone number', value: formatFullPhone(props.member) },
    { label: 'Birthday date', value: props.member.birthday },
    { label: 'Email', value: props.member.email },
    { label: 'Used referral code', value: props.member.usedReferralCode },
  )

  return rows
})
</script>

<template>
  <VRow>
    <VCol
      cols="12"
      md="8"
    >
      <VCard
        variant="outlined"
        class="bg-surface detail-card pa-6"
      >
        <div class="d-flex align-center gap-3 mb-4">
          <VAvatar
            color="primary"
            variant="tonal"
            rounded
            size="32"
            aria-hidden="true"
          >
            <VIcon
              icon="ri-contacts-line"
              size="20"
            />
          </VAvatar>
          <h2 class="text-h5 font-weight-medium text-high-emphasis mb-0">
            Basic info
          </h2>
        </div>

        <dl class="detail-fields ms-md-11">
          <div
            v-for="row in basicInfoRows"
            :key="row.label"
            class="detail-row py-4 border-b"
          >
            <dt class="text-body-1 font-weight-medium text-high-emphasis">
              {{ row.label }}
            </dt>
            <dd
              class="text-body-1 ms-0 detail-value"
              :class="row.value ? 'text-high-emphasis' : 'text-medium-emphasis'"
            >
              {{ row.value || 'Not available' }}
            </dd>
            <IconBtn
              v-if="row.copyable && row.value"
              color="primary"
              :aria-label="`Copy ${row.label}`"
              @click="emit('copy', row.label, row.value)"
            >
              <VIcon
                icon="ri-file-copy-line"
                size="20"
                aria-hidden="true"
              />
              <VTooltip
                activator="parent"
                location="top"
              >
                Copy {{ row.label }}
              </VTooltip>
            </IconBtn>
          </div>
        </dl>
      </VCard>
    </VCol>

    <VCol
      cols="12"
      md="4"
    >
      <VCard
        variant="outlined"
        class="bg-surface detail-card pa-6"
      >
        <div class="d-flex flex-column gap-3 mb-5">
          <div class="stat-tile pa-4 d-flex align-center gap-3">
            <VAvatar
              color="primary"
              variant="tonal"
              size="38"
              aria-hidden="true"
            >
              <VIcon
                icon="ri-coin-line"
                size="20"
              />
            </VAvatar>
            <div class="min-w-0">
              <p class="text-caption text-medium-emphasis mb-0">
                Member point
              </p>
              <p class="text-h5 font-weight-medium text-high-emphasis tabular-nums mb-0">
                {{ member.points.toLocaleString('en-US') }}
              </p>
            </div>
          </div>

          <div class="stat-tile pa-4 d-flex align-center gap-3">
            <VAvatar
              color="primary"
              variant="tonal"
              size="38"
              aria-hidden="true"
            >
              <VIcon
                icon="ri-coupon-3-line"
                size="20"
              />
            </VAvatar>
            <div class="min-w-0 flex-grow-1">
              <p class="text-caption text-medium-emphasis mb-0">
                Referral Code
              </p>
              <p class="text-h5 font-weight-medium text-high-emphasis text-truncate mb-0">
                {{ member.referralCode || 'Not available' }}
              </p>
            </div>
          </div>
        </div>

        <VDivider class="mb-5" />

        <dl class="d-flex flex-column gap-4 mb-6">
          <div>
            <dt class="text-body-2 text-medium-emphasis mb-1">
              Status
            </dt>
            <dd class="ms-0 d-flex align-center gap-2 text-body-1 font-weight-medium text-high-emphasis">
              <span
                class="status-dot"
                :class="member.status === 'Active' ? 'bg-success' : 'bg-secondary'"
                aria-hidden="true"
              />
              {{ member.status }}
            </dd>
          </div>
          <div>
            <dt class="text-body-2 text-medium-emphasis mb-1">
              Registered at
            </dt>
            <dd class="text-body-1 text-high-emphasis ms-0">
              {{ member.registeredAt }}
            </dd>
          </div>
          <div>
            <dt class="text-body-2 text-medium-emphasis mb-1">
              Last updated at
            </dt>
            <dd class="text-body-1 text-high-emphasis ms-0">
              {{ member.lastUpdatedAt }}
            </dd>
          </div>
        </dl>

        <div class="d-flex flex-column gap-3">
          <VBtn
            block
            variant="outlined"
            prepend-icon="ri-refresh-line"
            @click="emit('open-toggle-status')"
          >
            {{ member.status === 'Active' ? 'Deactivate' : 'Activate' }}
          </VBtn>
          <VBtn
            block
            variant="outlined"
            prepend-icon="ri-coupon-3-line"
            @click="emit('open-referral-code')"
          >
            Custom Referral Code
          </VBtn>
          <VBtn
            block
            variant="outlined"
            prepend-icon="ri-external-link-line"
            @click="emit('open-oddo-id')"
          >
            Update ODDO Member ID
          </VBtn>
          <VBtn
            block
            variant="outlined"
            prepend-icon="ri-smartphone-line"
            @click="emit('open-phone')"
          >
            Edit Phone Number
          </VBtn>
          <VBtn
            block
            variant="outlined"
            prepend-icon="ri-pencil-line"
            @click="emit('open-role')"
          >
            Edit Role
          </VBtn>
          <VBtn
            block
            variant="outlined"
            prepend-icon="ri-lock-line"
            @click="emit('open-password')"
          >
            Change Password
          </VBtn>
        </div>
      </VCard>
    </VCol>
  </VRow>
</template>

<style scoped>
.detail-card {
  border-radius: 12px;
}

.detail-row {
  display: grid;
  align-items: center;
  gap: 16px;
  grid-template-columns: minmax(130px, 240px) minmax(0, 1fr) auto;
}

.detail-value {
  overflow-wrap: anywhere;
}

.stat-tile {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 10px;
}

.status-dot {
  display: inline-block;
  border-radius: 999px;
  block-size: 8px;
  inline-size: 8px;
}

@media (max-width: 599px) {
  .detail-row {
    gap: 4px 16px;
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .detail-row dt {
    grid-column: 1 / -1;
  }
}
</style>
