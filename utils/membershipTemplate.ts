export type MemberRole = 'Customer' | 'Reseller' | 'Distributor'
export type MemberPlatform = 'iOS' | 'Android'
export type MemberStatus = 'Active' | 'Inactive'
export type AddressType = 'Home' | 'Minimarket' | 'Office'
export type AddressStatus = 'Waiting Verified' | 'Verified' | 'Declined'

export interface MemberPointHistoryItem {
  id: string
  title: string
  reference: string
  points: number
  date: string
  isoDate: string
}

export interface MemberAddressItem {
  id: string
  contactName: string
  contactNumber: string
  type: AddressType
  status: AddressStatus
  isDefault?: boolean
  addressDetail: string
  note: string
  photoUrl: string
  createdAt: string
}

export interface MemberReferralItem {
  id: string
  name: string
  customerId: string
  usedOn: string
}

export interface MemberRecord {
  id: string
  oddoMemberId: string
  customerId: string
  name: string
  email: string
  phoneCode: string
  phoneNumber: string
  birthday: string
  role: MemberRole
  resellerId?: string
  companyName?: string
  platform: MemberPlatform
  status: MemberStatus
  points: number
  referralCode: string
  usedReferralCode: string
  registeredAt: string
  lastUpdatedAt: string
  pointHistory: MemberPointHistoryItem[]
  savedAddresses: MemberAddressItem[]
  referralHistory: MemberReferralItem[]
}

export interface RoleKpiSummary {
  role: MemberRole
  icon: string
  color: 'primary' | 'warning' | 'error'
  total: number
  ios: number
  android: number
}

export const MEMBER_ROLE_OPTIONS: MemberRole[] = ['Customer', 'Reseller', 'Distributor']
export const MEMBER_PLATFORM_OPTIONS: MemberPlatform[] = ['iOS', 'Android']
export const MEMBER_STATUS_OPTIONS: MemberStatus[] = ['Active', 'Inactive']
export const ADDRESS_TYPE_OPTIONS: AddressType[] = ['Home', 'Minimarket', 'Office']
export const ADDRESS_STATUS_OPTIONS: AddressStatus[] = ['Waiting Verified', 'Verified', 'Declined']
export const PHONE_CODE_OPTIONS = ['+62', '+886', '+65', '+60']

export const DEFAULT_ADDRESS_PHOTO = '/images/membership/address-photo.png'

export const getMemberInitials = (name: string): string => {
  const parts = name
    .replace(/^(mr\.|ms\.|mrs\.|dr\.)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (!parts.length)
    return '?'

  return parts.slice(0, 2).map(part => part[0]).join('').toUpperCase()
}

export const formatFullPhone = (member: Pick<MemberRecord, 'phoneCode' | 'phoneNumber'>): string => {
  const num = member.phoneNumber.trim()
  if (!num)
    return ''

  return `${member.phoneCode} ${num}`.trim()
}

export const formatDisplayDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export const formatShortDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export const computeRoleKpis = (members: MemberRecord[]): RoleKpiSummary[] => {
  const definitions: Array<{ role: MemberRole; icon: string; color: 'primary' | 'warning' | 'error' }> = [
    { role: 'Customer', icon: 'ri-group-line', color: 'primary' },
    { role: 'Reseller', icon: 'ri-shopping-basket-line', color: 'warning' },
    { role: 'Distributor', icon: 'ri-truck-line', color: 'error' },
  ]

  return definitions.map(def => {
    const group = members.filter(item => item.role === def.role)

    return {
      ...def,
      total: group.length,
      ios: group.filter(item => item.platform === 'iOS').length,
      android: group.filter(item => item.platform === 'Android').length,
    }
  })
}

const samplePointHistory = (): MemberPointHistoryItem[] => [
  { id: 'pt-1', title: 'Free points', reference: 'Added from Admin', points: 20, date: 'October 14, 2025', isoDate: '2025-10-14' },
  { id: 'pt-2', title: 'Use Point on Orders', reference: 'INV.091023.902132', points: -20, date: 'October 12, 2025', isoDate: '2025-10-12' },
  { id: 'pt-3', title: 'Get Point from Orders', reference: 'INV.091023.902131', points: 20, date: 'October 10, 2025', isoDate: '2025-10-10' },
  { id: 'pt-4', title: 'Use Point on Orders', reference: 'INV.091023.902128', points: -20, date: 'October 8, 2025', isoDate: '2025-10-08' },
  { id: 'pt-5', title: 'Get Point from Orders', reference: 'INV.091023.902125', points: 20, date: 'October 5, 2025', isoDate: '2025-10-05' },
  { id: 'pt-6', title: 'Get Point from Orders', reference: 'INV.091023.902120', points: 20, date: 'September 29, 2025', isoDate: '2025-09-29' },
  { id: 'pt-7', title: 'Get Point from Orders', reference: 'INV.091023.902114', points: 20, date: 'September 24, 2025', isoDate: '2025-09-24' },
  { id: 'pt-8', title: 'Get Point from Orders', reference: 'INV.091023.902109', points: 20, date: 'September 18, 2025', isoDate: '2025-09-18' },
]

const sampleAddresses = (): MemberAddressItem[] => [
  {
    id: 'addr-1',
    contactName: 'Chen Wei-Lun',
    contactNumber: '+886 912-345-678',
    type: 'Home',
    status: 'Waiting Verified',
    isDefault: false,
    addressDetail: 'No. 201, Zhongzheng Road, West District, Taichung City 403',
    note: 'Beside of the mall',
    photoUrl: DEFAULT_ADDRESS_PHOTO,
    createdAt: '20 August 2024, 20:30',
  },
  {
    id: 'addr-2',
    contactName: 'Wang Yu-Cheng',
    contactNumber: '+886 912-345-678',
    type: 'Home',
    status: 'Verified',
    isDefault: true,
    addressDetail: 'No. 88, Section 2, Taiwan Boulevard, West District, Taichung City 403',
    note: 'Green gate near corner bakery',
    photoUrl: DEFAULT_ADDRESS_PHOTO,
    createdAt: '18 August 2024, 14:15',
  },
  {
    id: 'addr-3',
    contactName: 'Lin Chia-Hao',
    contactNumber: '+886 921-654-321',
    type: 'Home',
    status: 'Declined',
    isDefault: false,
    addressDetail: 'No. 15, Lane 42, Gongyi Road, Nantun District, Taichung City 408',
    note: 'Building entrance behind convenience store',
    photoUrl: DEFAULT_ADDRESS_PHOTO,
    createdAt: '12 August 2024, 09:40',
  },
  {
    id: 'addr-4',
    contactName: 'Yang Li-Jing',
    contactNumber: '+886 933-888-112',
    type: 'Minimarket',
    status: 'Verified',
    isDefault: false,
    addressDetail: 'No. 201, Zhongzheng Road, West District, Taichung City 403',
    note: 'Drop off at front counter',
    photoUrl: DEFAULT_ADDRESS_PHOTO,
    createdAt: '5 August 2024, 17:05',
  },
]

const sampleReferrals = (): MemberReferralItem[] => [
  { id: 'ref-1', name: 'Jennifer Summers', customerId: 'INW-8102930232', usedOn: 'October 14, 2025' },
  { id: 'ref-2', name: 'Mr. Justin Richardson', customerId: 'INW-8102930239', usedOn: 'October 11, 2025' },
  { id: 'ref-3', name: 'Nicholas Tanner', customerId: 'INW-8102930244', usedOn: 'October 8, 2025' },
  { id: 'ref-4', name: 'Crystal Mays', customerId: 'INW-8102930251', usedOn: 'October 2, 2025' },
  { id: 'ref-5', name: 'Mary Garcia', customerId: 'INW-8102930260', usedOn: 'September 27, 2025' },
  { id: 'ref-6', name: 'Megan Roberts', customerId: 'INW-8102930268', usedOn: 'September 21, 2025' },
  { id: 'ref-7', name: 'Joseph Oliver', customerId: 'INW-8102930275', usedOn: 'September 14, 2025' },
]

export const buildDefaultMembers = (): MemberRecord[] => [
  {
    id: 'member-1',
    oddoMemberId: 'PH20220102001',
    customerId: 'INW-8102930201',
    name: 'Cristofer Mango',
    email: 'jacinthe_blick@hotmail.com',
    phoneCode: '+62',
    phoneNumber: '89819289323',
    birthday: '10/12/1999',
    role: 'Customer',
    platform: 'iOS',
    status: 'Active',
    points: 270,
    referralCode: 'RKO8129',
    usedReferralCode: '',
    registeredAt: 'Oct 11, 2023',
    lastUpdatedAt: 'Oct 14, 2025',
    pointHistory: samplePointHistory(),
    savedAddresses: sampleAddresses(),
    referralHistory: sampleReferrals(),
  },
  {
    id: 'member-2',
    oddoMemberId: 'PH20220102002',
    customerId: 'INW-8102930202',
    name: 'Jennifer Summers',
    email: 'tristin_johnson@gmail.com',
    phoneCode: '+886',
    phoneNumber: '912345601',
    birthday: '04/03/1995',
    role: 'Customer',
    platform: 'iOS',
    status: 'Active',
    points: 140,
    referralCode: 'JNS4021',
    usedReferralCode: 'RKO8129',
    registeredAt: 'Nov 02, 2023',
    lastUpdatedAt: 'Oct 10, 2025',
    pointHistory: samplePointHistory().slice(0, 4),
    savedAddresses: sampleAddresses().slice(0, 2),
    referralHistory: sampleReferrals().slice(0, 3),
  },
  {
    id: 'member-3',
    oddoMemberId: 'PH20220102003',
    customerId: 'INW-8102930203',
    name: 'Mr. Justin Richardson',
    email: 'toney21@yahoo.com',
    phoneCode: '+886',
    phoneNumber: '932884120',
    birthday: '22/08/1988',
    role: 'Distributor',
    companyName: 'PT. Dewa Sejahtera',
    platform: 'iOS',
    status: 'Active',
    points: 890,
    referralCode: 'DST9012',
    usedReferralCode: '',
    registeredAt: 'Dec 15, 2023',
    lastUpdatedAt: 'Oct 09, 2025',
    pointHistory: samplePointHistory().slice(0, 5),
    savedAddresses: sampleAddresses().slice(1, 3),
    referralHistory: sampleReferrals().slice(0, 4),
  },
  {
    id: 'member-4',
    oddoMemberId: 'PH20220102004',
    customerId: 'INW-8102930204',
    name: 'Nicholas Tanner',
    email: 'hunter_kuhic68@hotmail.com',
    phoneCode: '+62',
    phoneNumber: '81244559011',
    birthday: '15/06/1993',
    role: 'Reseller',
    resellerId: '0910923232',
    platform: 'Android',
    status: 'Inactive',
    points: 320,
    referralCode: 'RSL7714',
    usedReferralCode: 'RKO8129',
    registeredAt: 'Jan 08, 2024',
    lastUpdatedAt: 'Sep 28, 2025',
    pointHistory: samplePointHistory().slice(1, 4),
    savedAddresses: sampleAddresses().slice(0, 1),
    referralHistory: sampleReferrals().slice(0, 2),
  },
  {
    id: 'member-5',
    oddoMemberId: 'PH20220102005',
    customerId: 'INW-8102930205',
    name: 'Crystal Mays',
    email: 'norene_bins@yahoo.com',
    phoneCode: '+886',
    phoneNumber: '955201944',
    birthday: '09/11/1997',
    role: 'Customer',
    platform: 'Android',
    status: 'Active',
    points: 60,
    referralCode: 'CRM2048',
    usedReferralCode: 'RKO8129',
    registeredAt: 'Feb 19, 2024',
    lastUpdatedAt: 'Oct 05, 2025',
    pointHistory: samplePointHistory().slice(0, 2),
    savedAddresses: sampleAddresses().slice(1, 2),
    referralHistory: [],
  },
  {
    id: 'member-6',
    oddoMemberId: 'PH20220102006',
    customerId: 'INW-8102930206',
    name: 'Mary Garcia',
    email: 'emmitt.walker14@hotmail.com',
    phoneCode: '+62',
    phoneNumber: '85790123344',
    birthday: '19/01/1994',
    role: 'Customer',
    platform: 'Android',
    status: 'Active',
    points: 180,
    referralCode: 'MRG5510',
    usedReferralCode: '',
    registeredAt: 'Mar 04, 2024',
    lastUpdatedAt: 'Oct 01, 2025',
    pointHistory: samplePointHistory().slice(2, 5),
    savedAddresses: sampleAddresses().slice(0, 2),
    referralHistory: sampleReferrals().slice(2, 4),
  },
  {
    id: 'member-7',
    oddoMemberId: 'PH20220102007',
    customerId: 'INW-8102930207',
    name: 'Megan Roberts',
    email: 'patrick.howe73@gmail.com',
    phoneCode: '+886',
    phoneNumber: '911220394',
    birthday: '30/05/1998',
    role: 'Reseller',
    resellerId: '0910923418',
    platform: 'Android',
    status: 'Active',
    points: 410,
    referralCode: 'MGR3309',
    usedReferralCode: 'DST9012',
    registeredAt: 'Apr 12, 2024',
    lastUpdatedAt: 'Sep 25, 2025',
    pointHistory: samplePointHistory().slice(0, 3),
    savedAddresses: sampleAddresses().slice(3, 4),
    referralHistory: sampleReferrals().slice(0, 2),
  },
  {
    id: 'member-8',
    oddoMemberId: 'PH20220102008',
    customerId: 'INW-8102930208',
    name: 'Joseph Oliver',
    email: 'jennyfer.mayert37@hotmail.com',
    phoneCode: '+886',
    phoneNumber: '988102344',
    birthday: '11/09/1991',
    role: 'Customer',
    platform: 'Android',
    status: 'Active',
    points: 95,
    referralCode: 'JOL8831',
    usedReferralCode: '',
    registeredAt: 'May 22, 2024',
    lastUpdatedAt: 'Sep 19, 2025',
    pointHistory: [],
    savedAddresses: [],
    referralHistory: [],
  },
  {
    id: 'member-9',
    oddoMemberId: 'PH20220102009',
    customerId: 'INW-8102930209',
    name: 'Ayu Prameswari',
    email: 'ayu.prameswari@gmail.com',
    phoneCode: '+62',
    phoneNumber: '81389001122',
    birthday: '02/02/1996',
    role: 'Reseller',
    resellerId: '0910923590',
    platform: 'iOS',
    status: 'Active',
    points: 540,
    referralCode: 'AYU6420',
    usedReferralCode: '',
    registeredAt: 'Jun 14, 2024',
    lastUpdatedAt: 'Sep 15, 2025',
    pointHistory: samplePointHistory().slice(0, 4),
    savedAddresses: sampleAddresses().slice(0, 2),
    referralHistory: sampleReferrals().slice(1, 5),
  },
  {
    id: 'member-10',
    oddoMemberId: 'PH20220102010',
    customerId: 'INW-8102930210',
    name: 'Hendra Wijaya',
    email: 'hendra.wijaya@inwan.tw',
    phoneCode: '+62',
    phoneNumber: '81122334455',
    birthday: '27/07/1986',
    role: 'Distributor',
    companyName: 'CV. Nusantara Makmur',
    platform: 'Android',
    status: 'Active',
    points: 1120,
    referralCode: 'HND1108',
    usedReferralCode: '',
    registeredAt: 'Jul 03, 2024',
    lastUpdatedAt: 'Sep 10, 2025',
    pointHistory: samplePointHistory().slice(0, 6),
    savedAddresses: sampleAddresses().slice(1, 4),
    referralHistory: sampleReferrals().slice(0, 5),
  },
  {
    id: 'member-11',
    oddoMemberId: 'PH20220102011',
    customerId: 'INW-8102930211',
    name: 'Chen Mei-Ling',
    email: '',
    phoneCode: '+886',
    phoneNumber: '922334455',
    birthday: '14/04/1999',
    role: 'Customer',
    platform: 'iOS',
    status: 'Inactive',
    points: 0,
    referralCode: 'CML9920',
    usedReferralCode: '',
    registeredAt: 'Aug 18, 2024',
    lastUpdatedAt: 'Aug 20, 2025',
    pointHistory: [],
    savedAddresses: sampleAddresses().slice(0, 1),
    referralHistory: [],
  },
  {
    id: 'member-12',
    oddoMemberId: 'PH20220102012',
    customerId: 'INW-8102930212',
    name: 'Budi Santoso',
    email: 'budi.santoso@yahoo.com',
    phoneCode: '+62',
    phoneNumber: '87811229900',
    birthday: '05/10/1990',
    role: 'Distributor',
    companyName: 'PT. Sinar Harapan Jaya',
    platform: 'Android',
    status: 'Active',
    points: 760,
    referralCode: 'BDS4451',
    usedReferralCode: 'HND1108',
    registeredAt: 'Sep 09, 2024',
    lastUpdatedAt: 'Aug 15, 2025',
    pointHistory: samplePointHistory().slice(0, 3),
    savedAddresses: sampleAddresses().slice(1, 2),
    referralHistory: sampleReferrals().slice(0, 3),
  },
  {
    id: 'member-13',
    oddoMemberId: 'PH20220102013',
    customerId: 'INW-8102930213',
    name: 'Siti Rahmawati',
    email: 'siti.rahmawati@gmail.com',
    phoneCode: '+62',
    phoneNumber: '85677889911',
    birthday: '21/12/1996',
    role: 'Reseller',
    resellerId: '0910923881',
    platform: 'Android',
    status: 'Active',
    points: 290,
    referralCode: 'STR5521',
    usedReferralCode: 'AYU6420',
    registeredAt: 'Oct 01, 2024',
    lastUpdatedAt: 'Aug 04, 2025',
    pointHistory: samplePointHistory().slice(2, 6),
    savedAddresses: sampleAddresses().slice(0, 2),
    referralHistory: sampleReferrals().slice(0, 1),
  },
]
