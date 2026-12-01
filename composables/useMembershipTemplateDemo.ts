import {
  buildDefaultMembers,
  formatDisplayDate,
  formatShortDate,
  type AddressStatus,
  type AddressType,
  type MemberRecord,
  type MemberRole,
} from '@/utils/membershipTemplate'

export interface UpdateAddressPayload {
  contactName: string
  contactNumber: string
  type: AddressType
  status: AddressStatus
  addressDetail: string
  note: string
}

export const useMembershipTemplateDemo = () => {
  const members = useState<MemberRecord[]>('membership-template-demo-members', buildDefaultMembers)

  const findMember = (id: string) => members.value.find(item => item.id === id)

  const touchMember = (member: MemberRecord) => {
    member.lastUpdatedAt = formatShortDate(new Date())
  }

  const toggleMemberStatus = (id: string) => {
    const member = findMember(id)
    if (!member)
      return null

    member.status = member.status === 'Active' ? 'Inactive' : 'Active'
    touchMember(member)

    return member.status
  }

  const updateOddoMemberId = (id: string, oddoMemberId: string) => {
    const member = findMember(id)
    if (!member)
      return false

    member.oddoMemberId = oddoMemberId.trim()
    touchMember(member)

    return true
  }

  const updateReferralCode = (id: string, referralCode: string) => {
    const member = findMember(id)
    if (!member)
      return false

    member.referralCode = referralCode.trim().toUpperCase()
    touchMember(member)

    return true
  }

  const updatePhoneNumber = (id: string, phoneCode: string, phoneNumber: string) => {
    const member = findMember(id)
    if (!member)
      return false

    member.phoneCode = phoneCode.trim()
    member.phoneNumber = phoneNumber.trim()
    touchMember(member)

    return true
  }

  const updateRole = (id: string, role: MemberRole, extra: { resellerId?: string; companyName?: string }) => {
    const member = findMember(id)
    if (!member)
      return false

    member.role = role
    member.resellerId = role === 'Reseller' ? (extra.resellerId?.trim() || '') : undefined
    member.companyName = role === 'Distributor' ? (extra.companyName?.trim() || '') : undefined
    touchMember(member)

    return true
  }

  const addMemberPoints = (id: string, amount: number) => {
    const member = findMember(id)
    if (!member || !Number.isFinite(amount) || amount <= 0)
      return false

    const now = new Date()

    member.points += amount
    member.pointHistory.unshift({
      id: `pt-${Date.now()}`,
      title: 'Free points',
      reference: 'Added from Admin',
      points: amount,
      date: formatDisplayDate(now),
      isoDate: now.toISOString().slice(0, 10),
    })
    touchMember(member)

    return true
  }

  const updateAddressStatus = (memberId: string, addressId: string, status: AddressStatus) => {
    const member = findMember(memberId)
    const address = member?.savedAddresses.find(item => item.id === addressId)
    if (!member || !address)
      return false

    address.status = status
    touchMember(member)

    return true
  }

  const updateAddress = (memberId: string, addressId: string, payload: UpdateAddressPayload) => {
    const member = findMember(memberId)
    const address = member?.savedAddresses.find(item => item.id === addressId)
    if (!member || !address)
      return false

    address.contactName = payload.contactName.trim()
    address.contactNumber = payload.contactNumber.trim()
    address.type = payload.type
    address.status = payload.status
    address.addressDetail = payload.addressDetail.trim()
    address.note = payload.note.trim()
    touchMember(member)

    return true
  }

  return {
    members,
    findMember,
    toggleMemberStatus,
    updateOddoMemberId,
    updateReferralCode,
    updatePhoneNumber,
    updateRole,
    addMemberPoints,
    updateAddressStatus,
    updateAddress,
  }
}
