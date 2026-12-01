<script setup lang="ts">
import { requiredValidator } from '@core/utils/validators'
import {
  ADDRESS_STATUS_OPTIONS,
  ADDRESS_TYPE_OPTIONS,
  MEMBER_ROLE_OPTIONS,
  PHONE_CODE_OPTIONS,
  type AddressStatus,
  type AddressType,
  type MemberAddressItem,
  type MemberRecord,
  type MemberRole,
} from '@/utils/membershipTemplate'
import type { UpdateAddressPayload } from '@/composables/useMembershipTemplateDemo'

export type MembershipDialogType =
  | 'toggle-status'
  | 'referral-code'
  | 'oddo-id'
  | 'phone'
  | 'role'
  | 'password'
  | 'add-point'
  | 'edit-address'
  | 'approve-address'
  | 'decline-address'

const props = defineProps<{
  member: MemberRecord
  activeDialog: MembershipDialogType | null
  selectedAddress: MemberAddressItem | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'confirm-toggle-status'): void
  (e: 'save-referral-code', code: string): void
  (e: 'save-oddo-id', oddoId: string): void
  (e: 'save-phone', phoneCode: string, phoneNumber: string): void
  (e: 'save-role', role: MemberRole, extra: { resellerId?: string; companyName?: string }): void
  (e: 'save-password'): void
  (e: 'confirm-add-point', amount: number): void
  (e: 'save-address', addressId: string, payload: UpdateAddressPayload): void
  (e: 'confirm-approve-address', addressId: string): void
  (e: 'confirm-decline-address', addressId: string): void
}>()

const makeDialogModel = (type: MembershipDialogType) => computed({
  get: () => props.activeDialog === type,
  set: value => {
    if (!value)
      emit('close')
  },
})

const toggleStatusOpen = makeDialogModel('toggle-status')
const referralCodeOpen = makeDialogModel('referral-code')
const oddoIdOpen = makeDialogModel('oddo-id')
const phoneOpen = makeDialogModel('phone')
const roleOpen = makeDialogModel('role')
const passwordOpen = makeDialogModel('password')
const addPointOpen = makeDialogModel('add-point')
const editAddressOpen = makeDialogModel('edit-address')
const approveAddressOpen = makeDialogModel('approve-address')
const declineAddressOpen = makeDialogModel('decline-address')

// Secondary step confirmation for Add Point
const confirmAddPointOpen = ref(false)
const pendingPoints = ref(0)

// Form states
const referralFormValid = ref(false)
const referralCodeInput = ref('')

const oddoFormValid = ref(false)
const oddoIdInput = ref('')

const phoneFormValid = ref(false)
const phoneCodeInput = ref('+62')
const phoneNumberInput = ref('')

const roleFormValid = ref(false)
const roleInput = ref<MemberRole>('Customer')
const resellerIdInput = ref('')
const companyNameInput = ref('')

const passwordFormValid = ref(false)
const newPassword = ref('')
const confirmPassword = ref('')
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

const addPointFormValid = ref(false)
const pointInput = ref<string>('20')

const addressFormValid = ref(false)
const addressForm = reactive<{
  contactName: string
  contactNumber: string
  type: AddressType
  status: AddressStatus
  addressDetail: string
  note: string
}>({
  contactName: '',
  contactNumber: '',
  type: 'Home',
  status: 'Waiting Verified',
  addressDetail: '',
  note: '',
})

watch(() => props.activeDialog, dialog => {
  if (!dialog)
    return

  if (dialog === 'referral-code')
    referralCodeInput.value = props.member.referralCode

  if (dialog === 'oddo-id')
    oddoIdInput.value = props.member.oddoMemberId

  if (dialog === 'phone') {
    phoneCodeInput.value = props.member.phoneCode || '+62'
    phoneNumberInput.value = props.member.phoneNumber
  }

  if (dialog === 'role') {
    roleInput.value = props.member.role
    resellerIdInput.value = props.member.resellerId || ''
    companyNameInput.value = props.member.companyName || ''
  }

  if (dialog === 'password') {
    newPassword.value = ''
    confirmPassword.value = ''
    showNewPassword.value = false
    showConfirmPassword.value = false
  }

  if (dialog === 'add-point')
    pointInput.value = '20'

  if (dialog === 'edit-address' && props.selectedAddress) {
    addressForm.contactName = props.selectedAddress.contactName
    addressForm.contactNumber = props.selectedAddress.contactNumber
    addressForm.type = props.selectedAddress.type
    addressForm.status = props.selectedAddress.status
    addressForm.addressDetail = props.selectedAddress.addressDetail
    addressForm.note = props.selectedAddress.note
  }
})

// Validators
const referralCodeValidator = (value: string) => {
  const trimmed = (value || '').trim()
  if (!trimmed)
    return 'Referral code is required.'
  if (!/^[A-Za-z0-9_-]{4,16}$/.test(trimmed))
    return 'Use 4–16 letters, numbers, hyphens, or underscores.'

  return true
}

const phoneDigitsValidator = (value: string) => {
  const trimmed = (value || '').trim()
  if (!trimmed)
    return 'Phone number is required.'
  if (!/^[0-9-\s]{6,18}$/.test(trimmed))
    return 'Enter a valid phone number.'

  return true
}

const minPasswordValidator = (value: string) => {
  if (!value || value.length < 8)
    return 'Password must be at least 8 characters.'

  return true
}

const confirmPasswordValidator = (value: string) => {
  if (value !== newPassword.value)
    return 'Passwords do not match.'

  return true
}

const pointRangeValidator = (value: string | number) => {
  const num = Number(value)
  if (!Number.isInteger(num) || num < 1)
    return 'Enter a whole number greater than 0.'
  if (num > 1000)
    return 'Maximum 1000 points can be added at once.'

  return true
}

// Submit handlers
const submitReferralCode = () => {
  if (!referralFormValid.value)
    return
  emit('save-referral-code', referralCodeInput.value)
}

const submitOddoId = () => {
  if (!oddoFormValid.value)
    return
  emit('save-oddo-id', oddoIdInput.value)
}

const submitPhone = () => {
  if (!phoneFormValid.value)
    return
  emit('save-phone', phoneCodeInput.value, phoneNumberInput.value)
}

const submitRole = () => {
  if (!roleFormValid.value)
    return
  emit('save-role', roleInput.value, {
    resellerId: resellerIdInput.value,
    companyName: companyNameInput.value,
  })
}

const submitPassword = () => {
  if (!passwordFormValid.value)
    return
  emit('save-password')
}

const requestAddPointConfirmation = () => {
  if (!addPointFormValid.value)
    return
  pendingPoints.value = Number(pointInput.value)
  emit('close')
  confirmAddPointOpen.value = true
}

const confirmAddPoint = () => {
  if (pendingPoints.value <= 0)
    return
  emit('confirm-add-point', pendingPoints.value)
  confirmAddPointOpen.value = false
  pendingPoints.value = 0
}

const submitAddress = () => {
  if (!addressFormValid.value || !props.selectedAddress)
    return
  emit('save-address', props.selectedAddress.id, { ...addressForm })
}
</script>

<template>
  <!-- 1. Deactivate / Activate Confirmation -->
  <VDialog
    v-model="toggleStatusOpen"
    max-width="440"
    aria-labelledby="member-toggle-status-title"
  >
    <VCard>
      <DialogCloseBtn @click="toggleStatusOpen = false" />
      <VCardTitle id="member-toggle-status-title">
        {{ member.status === 'Active' ? 'Deactivate member?' : 'Activate member?' }}
      </VCardTitle>
      <VCardText>
        Are you sure you want to {{ member.status === 'Active' ? 'deactivate' : 'activate' }}
        <strong class="font-weight-medium text-high-emphasis">{{ member.name }}</strong>?
      </VCardText>
      <VCardActions>
        <VBtn
          color="secondary"
          variant="outlined"
          @click="toggleStatusOpen = false"
        >
          Close
        </VBtn>
        <VBtn
          :color="member.status === 'Active' ? 'error' : 'primary'"
          @click="emit('confirm-toggle-status')"
        >
          {{ member.status === 'Active' ? 'Deactivate' : 'Activate' }}
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>

  <!-- 2. Custom Referral Code -->
  <VDialog
    v-model="referralCodeOpen"
    max-width="480"
    aria-labelledby="member-referral-code-title"
  >
    <VForm
      v-model="referralFormValid"
      @submit.prevent="submitReferralCode"
    >
      <VCard>
        <DialogCloseBtn @click="referralCodeOpen = false" />
        <VCardTitle id="member-referral-code-title">
          Custom Referral Code
        </VCardTitle>
        <VCardText>
          <VTextField
            v-model="referralCodeInput"
            label="Referral Code"
            placeholder="e.g. RKO8129"
            :rules="[referralCodeValidator]"
          />
        </VCardText>
        <VCardActions>
          <VBtn
            color="secondary"
            variant="outlined"
            @click="referralCodeOpen = false"
          >
            Close
          </VBtn>
          <VBtn
            color="primary"
            type="submit"
            :disabled="!referralFormValid"
          >
            Update
          </VBtn>
        </VCardActions>
      </VCard>
    </VForm>
  </VDialog>

  <!-- 3. Update ODDO Member ID -->
  <VDialog
    v-model="oddoIdOpen"
    max-width="480"
    aria-labelledby="member-oddo-id-title"
  >
    <VForm
      v-model="oddoFormValid"
      @submit.prevent="submitOddoId"
    >
      <VCard>
        <DialogCloseBtn @click="oddoIdOpen = false" />
        <VCardTitle id="member-oddo-id-title">
          ODDO Member ID
        </VCardTitle>
        <VCardText>
          <VTextField
            v-model="oddoIdInput"
            label="ID"
            placeholder="e.g. PH20220102001"
            :rules="[requiredValidator]"
          />
        </VCardText>
        <VCardActions>
          <VBtn
            color="secondary"
            variant="outlined"
            @click="oddoIdOpen = false"
          >
            Close
          </VBtn>
          <VBtn
            color="primary"
            type="submit"
            :disabled="!oddoFormValid"
          >
            Update
          </VBtn>
        </VCardActions>
      </VCard>
    </VForm>
  </VDialog>

  <!-- 4. Edit Phone Number -->
  <VDialog
    v-model="phoneOpen"
    max-width="480"
    aria-labelledby="member-edit-phone-title"
  >
    <VForm
      v-model="phoneFormValid"
      @submit.prevent="submitPhone"
    >
      <VCard>
        <DialogCloseBtn @click="phoneOpen = false" />
        <VCardTitle id="member-edit-phone-title">
          Edit Phone Number
        </VCardTitle>
        <VCardText>
          <VRow dense>
            <VCol cols="4">
              <VSelect
                v-model="phoneCodeInput"
                label="Phone code"
                :items="PHONE_CODE_OPTIONS"
                :rules="[requiredValidator]"
              />
            </VCol>
            <VCol cols="8">
              <VTextField
                v-model="phoneNumberInput"
                label="Phone number"
                placeholder="891892323"
                :rules="[phoneDigitsValidator]"
              />
            </VCol>
          </VRow>
        </VCardText>
        <VCardActions>
          <VBtn
            color="secondary"
            variant="outlined"
            @click="phoneOpen = false"
          >
            Close
          </VBtn>
          <VBtn
            color="primary"
            type="submit"
            :disabled="!phoneFormValid"
          >
            Update
          </VBtn>
        </VCardActions>
      </VCard>
    </VForm>
  </VDialog>

  <!-- 5. Edit Role (Conditional Reseller ID / Company Name) -->
  <VDialog
    v-model="roleOpen"
    max-width="480"
    aria-labelledby="member-edit-role-title"
  >
    <VForm
      v-model="roleFormValid"
      @submit.prevent="submitRole"
    >
      <VCard>
        <DialogCloseBtn @click="roleOpen = false" />
        <VCardTitle id="member-edit-role-title">
          Change role
        </VCardTitle>
        <VCardText class="d-flex flex-column gap-4">
          <VSelect
            v-model="roleInput"
            label="Role"
            :items="MEMBER_ROLE_OPTIONS"
            :rules="[requiredValidator]"
          />
          <VTextField
            v-if="roleInput === 'Reseller'"
            v-model="resellerIdInput"
            label="Reseller ID"
            placeholder="0910923232"
            :rules="[requiredValidator]"
          />
          <VTextField
            v-if="roleInput === 'Distributor'"
            v-model="companyNameInput"
            label="Company name"
            placeholder="PT. Dewa Sejahtera"
            :rules="[requiredValidator]"
          />
        </VCardText>
        <VCardActions>
          <VBtn
            color="secondary"
            variant="outlined"
            @click="roleOpen = false"
          >
            Close
          </VBtn>
          <VBtn
            color="primary"
            type="submit"
            :disabled="!roleFormValid"
          >
            Update
          </VBtn>
        </VCardActions>
      </VCard>
    </VForm>
  </VDialog>

  <!-- 6. Change Password -->
  <VDialog
    v-model="passwordOpen"
    max-width="480"
    aria-labelledby="member-change-password-title"
  >
    <VForm
      v-model="passwordFormValid"
      @submit.prevent="submitPassword"
    >
      <VCard>
        <DialogCloseBtn @click="passwordOpen = false" />
        <VCardTitle id="member-change-password-title">
          Change password
        </VCardTitle>
        <VCardText class="d-flex flex-column gap-4">
          <VTextField
            v-model="newPassword"
            label="New password"
            :type="showNewPassword ? 'text' : 'password'"
            :append-inner-icon="showNewPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
            :rules="[requiredValidator, minPasswordValidator]"
            @click:append-inner="showNewPassword = !showNewPassword"
          />
          <VTextField
            v-model="confirmPassword"
            label="Confirm new password"
            :type="showConfirmPassword ? 'text' : 'password'"
            :append-inner-icon="showConfirmPassword ? 'ri-eye-off-line' : 'ri-eye-line'"
            :rules="[requiredValidator, confirmPasswordValidator]"
            @click:append-inner="showConfirmPassword = !showConfirmPassword"
          />
        </VCardText>
        <VCardActions>
          <VBtn
            color="secondary"
            variant="outlined"
            @click="passwordOpen = false"
          >
            Close
          </VBtn>
          <VBtn
            color="primary"
            type="submit"
            :disabled="!passwordFormValid"
          >
            Save Changes
          </VBtn>
        </VCardActions>
      </VCard>
    </VForm>
  </VDialog>

  <!-- 7a. Add Point Form -->
  <VDialog
    v-model="addPointOpen"
    max-width="480"
    aria-labelledby="member-add-point-title"
  >
    <VForm
      v-model="addPointFormValid"
      @submit.prevent="requestAddPointConfirmation"
    >
      <VCard>
        <DialogCloseBtn @click="addPointOpen = false" />
        <VCardTitle id="member-add-point-title">
          Add point for user
        </VCardTitle>
        <VCardText>
          <VTextField
            v-model="pointInput"
            label="Point"
            type="number"
            min="1"
            max="1000"
            hint="You can add maximum 1000 points."
            persistent-hint
            :rules="[requiredValidator, pointRangeValidator]"
          />
        </VCardText>
        <VCardActions>
          <VBtn
            color="secondary"
            variant="outlined"
            @click="addPointOpen = false"
          >
            Close
          </VBtn>
          <VBtn
            color="primary"
            type="submit"
            :disabled="!addPointFormValid"
          >
            Add Point
          </VBtn>
        </VCardActions>
      </VCard>
    </VForm>
  </VDialog>

  <!-- 7b. Confirm Adding Points -->
  <VDialog
    v-model="confirmAddPointOpen"
    max-width="440"
    aria-labelledby="member-confirm-point-title"
  >
    <VCard>
      <DialogCloseBtn @click="confirmAddPointOpen = false" />
      <VCardTitle id="member-confirm-point-title">
        Confirmation of adding points
      </VCardTitle>
      <VCardText>
        Do you really want to give this user
        <strong class="font-weight-medium text-high-emphasis">{{ pendingPoints }} points</strong>?
        You can't undo this action.
      </VCardText>
      <VCardActions>
        <VBtn
          color="secondary"
          variant="outlined"
          @click="confirmAddPointOpen = false"
        >
          Close
        </VBtn>
        <VBtn
          color="primary"
          @click="confirmAddPoint"
        >
          Confirm
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>

  <!-- 8. Edit Address -->
  <VDialog
    v-model="editAddressOpen"
    max-width="480"
    aria-labelledby="member-edit-address-title"
  >
    <VForm
      v-model="addressFormValid"
      @submit.prevent="submitAddress"
    >
      <VCard>
        <DialogCloseBtn @click="editAddressOpen = false" />
        <VCardTitle id="member-edit-address-title">
          Edit Address
        </VCardTitle>
        <VCardText class="d-flex flex-column gap-4">
          <VTextField
            v-model="addressForm.contactName"
            label="Contact Name"
            :rules="[requiredValidator]"
          />
          <VTextField
            v-model="addressForm.contactNumber"
            label="Contact Number"
            :rules="[requiredValidator]"
          />
          <VSelect
            v-model="addressForm.type"
            label="Type"
            :items="ADDRESS_TYPE_OPTIONS"
            :rules="[requiredValidator]"
          />
          <VSelect
            v-model="addressForm.status"
            label="Status"
            :items="ADDRESS_STATUS_OPTIONS"
            :rules="[requiredValidator]"
          />
          <VTextarea
            v-model="addressForm.addressDetail"
            label="Address Detail"
            rows="3"
            auto-grow
            :rules="[requiredValidator]"
          />
          <VTextField
            v-model="addressForm.note"
            label="Note"
          />
        </VCardText>
        <VCardActions>
          <VBtn
            color="secondary"
            variant="outlined"
            @click="editAddressOpen = false"
          >
            Close
          </VBtn>
          <VBtn
            color="primary"
            type="submit"
            :disabled="!addressFormValid"
          >
            Save Changes
          </VBtn>
        </VCardActions>
      </VCard>
    </VForm>
  </VDialog>

  <!-- 9. Approve Address Confirmation -->
  <VDialog
    v-model="approveAddressOpen"
    max-width="440"
    aria-labelledby="member-approve-address-title"
  >
    <VCard>
      <DialogCloseBtn @click="approveAddressOpen = false" />
      <VCardTitle id="member-approve-address-title">
        Approve address?
      </VCardTitle>
      <VCardText>
        Are you sure you want to approve this address?
      </VCardText>
      <VCardActions>
        <VBtn
          color="secondary"
          variant="outlined"
          @click="approveAddressOpen = false"
        >
          Close
        </VBtn>
        <VBtn
          color="primary"
          @click="selectedAddress && emit('confirm-approve-address', selectedAddress.id)"
        >
          Approve
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>

  <!-- 10. Decline Address Confirmation -->
  <VDialog
    v-model="declineAddressOpen"
    max-width="440"
    aria-labelledby="member-decline-address-title"
  >
    <VCard>
      <DialogCloseBtn @click="declineAddressOpen = false" />
      <VCardTitle id="member-decline-address-title">
        Decline address?
      </VCardTitle>
      <VCardText>
        Are you sure you want to decline this address?
      </VCardText>
      <VCardActions>
        <VBtn
          color="secondary"
          variant="outlined"
          @click="declineAddressOpen = false"
        >
          Close
        </VBtn>
        <VBtn
          color="error"
          @click="selectedAddress && emit('confirm-decline-address', selectedAddress.id)"
        >
          Decline
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>
