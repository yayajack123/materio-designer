<script setup lang="ts">
import MemberActionDialogs, { type MembershipDialogType } from '@/components/membership/MemberActionDialogs.vue'
import MemberDetailsTab from '@/components/membership/MemberDetailsTab.vue'
import MemberPointHistoryTab from '@/components/membership/MemberPointHistoryTab.vue'
import MemberReferralHistoryTab from '@/components/membership/MemberReferralHistoryTab.vue'
import MemberSavedAddressTab from '@/components/membership/MemberSavedAddressTab.vue'
import UiSectionHeader from '@/components/ui/UiSectionHeader.vue'
import type { UpdateAddressPayload } from '@/composables/useMembershipTemplateDemo'
import { getMemberInitials, type MemberAddressItem, type MemberRole } from '@/utils/membershipTemplate'

definePageMeta({ sidebarRoute: 'page-template-membership' })

const route = useRoute()
const router = useRouter()

const {
  members,
  toggleMemberStatus,
  updateOddoMemberId,
  updateReferralCode,
  updatePhoneNumber,
  updateRole,
  addMemberPoints,
  updateAddressStatus,
  updateAddress,
} = useMembershipTemplateDemo()

const member = computed(() => members.value.find(item => item.id === String(route.params.id)))

useHead(() => ({
  title: member.value ? `${member.value.name} — Membership` : 'Member not found',
}))

const VALID_TABS = ['details', 'point-history', 'saved-address', 'history-referral'] as const
type MembershipTab = typeof VALID_TABS[number]

const resolveTab = (raw: unknown): MembershipTab => {
  const value = String(raw ?? '')

  return (VALID_TABS as readonly string[]).includes(value) ? value as MembershipTab : 'details'
}

const activeTab = computed<MembershipTab>({
  get: () => resolveTab(route.query.tab),
  set: value => {
    router.replace({ query: { ...route.query, tab: value } })
  },
})

const activeDialog = ref<MembershipDialogType | null>(null)
const selectedAddress = ref<MemberAddressItem | null>(null)

const snackbarOpen = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref<'success' | 'error'>('success')

const showFeedback = (message: string, color: 'success' | 'error' = 'success') => {
  snackbarMessage.value = message
  snackbarColor.value = color
  snackbarOpen.value = true
}

const closeDialog = () => {
  activeDialog.value = null
}

const openAddressDialog = (type: 'approve-address' | 'decline-address' | 'edit-address', address: MemberAddressItem) => {
  selectedAddress.value = address
  activeDialog.value = type
}

const handleCopy = async (label: string, value: string) => {
  try {
    await navigator.clipboard.writeText(value)
    showFeedback(`${label} copied to clipboard.`)
  }
  catch {
    showFeedback(`Could not copy ${label}. Select the text manually.`, 'error')
  }
}

const handleToggleStatus = () => {
  if (!member.value)
    return
  const nextStatus = toggleMemberStatus(member.value.id)
  closeDialog()
  if (nextStatus)
    showFeedback(`Member status changed to ${nextStatus} in this demo.`)
}

const handleSaveReferralCode = (code: string) => {
  if (!member.value)
    return
  updateReferralCode(member.value.id, code)
  closeDialog()
  showFeedback('Referral code updated in this demo.')
}

const handleSaveOddoId = (oddoId: string) => {
  if (!member.value)
    return
  updateOddoMemberId(member.value.id, oddoId)
  closeDialog()
  showFeedback('ODDO Member ID updated in this demo.')
}

const handleSavePhone = (phoneCode: string, phoneNumber: string) => {
  if (!member.value)
    return
  updatePhoneNumber(member.value.id, phoneCode, phoneNumber)
  closeDialog()
  showFeedback('Phone number updated in this demo.')
}

const handleSaveRole = (role: MemberRole, extra: { resellerId?: string; companyName?: string }) => {
  if (!member.value)
    return
  updateRole(member.value.id, role, extra)
  closeDialog()
  showFeedback(`Member role updated to ${role} in this demo.`)
}

const handleSavePassword = () => {
  closeDialog()
  showFeedback('Password updated in this demo.')
}

const handleConfirmAddPoint = (amount: number) => {
  if (!member.value)
    return
  addMemberPoints(member.value.id, amount)
  showFeedback(`Added ${amount} points to ${member.value.name}.`)
}

const handleSaveAddress = (addressId: string, payload: UpdateAddressPayload) => {
  if (!member.value)
    return
  updateAddress(member.value.id, addressId, payload)
  closeDialog()
  showFeedback('Address updated in this demo.')
}

const handleApproveAddress = (addressId: string) => {
  if (!member.value)
    return
  updateAddressStatus(member.value.id, addressId, 'Verified')
  closeDialog()
  showFeedback('Address approved and marked as Verified.')
}

const handleDeclineAddress = (addressId: string) => {
  if (!member.value)
    return
  updateAddressStatus(member.value.id, addressId, 'Declined')
  closeDialog()
  showFeedback('Address marked as Declined.')
}
</script>

<template>
  <section>
    <template v-if="member">
      <UiSectionHeader
        :back="{ name: 'page-template-membership' }"
        back-label="Back to member list"
        class="mb-6"
      >
        <template #prepend>
          <VAvatar
            size="34"
            color="grey-50"
            class="avatar-subtle-border"
            aria-hidden="true"
          >
            <span class="text-caption font-weight-medium text-high-emphasis">
              {{ getMemberInitials(member.name) }}
            </span>
          </VAvatar>
        </template>

        <h1 class="text-h4 font-weight-medium text-high-emphasis mb-0">
          {{ member.name }}
        </h1>
        <p class="text-body-2 text-medium-emphasis mb-0">
          {{ member.email || 'No email available' }}
        </p>

        <template #actions>
          <TemplatePrompt template="membership" />
        </template>
      </UiSectionHeader>

      <VTabs
        v-model="activeTab"
        class="v-tabs-bordered mb-6"
        aria-label="Member sections"
      >
        <VTab value="details">
          Details
        </VTab>
        <VTab value="point-history">
          Point History
        </VTab>
        <VTab value="saved-address">
          Saved Address
        </VTab>
        <VTab value="history-referral">
          History Referral
        </VTab>
      </VTabs>

      <MemberDetailsTab
        v-if="activeTab === 'details'"
        :member="member"
        @copy="handleCopy"
        @open-toggle-status="activeDialog = 'toggle-status'"
        @open-referral-code="activeDialog = 'referral-code'"
        @open-oddo-id="activeDialog = 'oddo-id'"
        @open-phone="activeDialog = 'phone'"
        @open-role="activeDialog = 'role'"
        @open-password="activeDialog = 'password'"
      />

      <MemberPointHistoryTab
        v-else-if="activeTab === 'point-history'"
        :items="member.pointHistory"
        @open-add-point="activeDialog = 'add-point'"
      />

      <MemberSavedAddressTab
        v-else-if="activeTab === 'saved-address'"
        :addresses="member.savedAddresses"
        @approve="openAddressDialog('approve-address', $event)"
        @decline="openAddressDialog('decline-address', $event)"
        @edit="openAddressDialog('edit-address', $event)"
      />

      <MemberReferralHistoryTab
        v-else
        :items="member.referralHistory"
      />

      <MemberActionDialogs
        :member="member"
        :active-dialog="activeDialog"
        :selected-address="selectedAddress"
        @close="closeDialog"
        @confirm-toggle-status="handleToggleStatus"
        @save-referral-code="handleSaveReferralCode"
        @save-oddo-id="handleSaveOddoId"
        @save-phone="handleSavePhone"
        @save-role="handleSaveRole"
        @save-password="handleSavePassword"
        @confirm-add-point="handleConfirmAddPoint"
        @save-address="handleSaveAddress"
        @confirm-approve-address="handleApproveAddress"
        @confirm-decline-address="handleDeclineAddress"
      />

      <VSnackbar
        v-model="snackbarOpen"
        :color="snackbarColor"
        :timeout="4000"
      >
        {{ snackbarMessage }}
        <template #actions>
          <VBtn
            variant="text"
            :color="snackbarColor === 'error' ? 'on-error' : 'on-success'"
            @click="snackbarOpen = false"
          >
            Close
          </VBtn>
        </template>
      </VSnackbar>
    </template>

    <template v-else>
      <UiSectionHeader
        title="Member not found"
        title-class="text-h4"
        :back="{ name: 'page-template-membership' }"
        back-label="Back to member list"
        class="mb-6"
      >
        <template #actions>
          <TemplatePrompt template="membership" />
        </template>
      </UiSectionHeader>

      <VAlert
        type="warning"
        variant="tonal"
        title="Member record not found"
      >
        This demo member record does not exist or may have been reset.
      </VAlert>

      <VBtn
        class="mt-4"
        variant="outlined"
        :to="{ name: 'page-template-membership' }"
      >
        Back to member list
      </VBtn>
    </template>
  </section>
</template>

<style scoped>
.avatar-subtle-border {
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
</style>
