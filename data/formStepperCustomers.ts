export interface FormStepperCustomer {
  id: string
  memberCode: string
  memberNumber: string
  name: string
  initials: string
  gender: 'Male' | 'Female'
  age: number
  profession: string
  region: string
  memberRank: 'Bronze' | 'Silver' | 'Gold' | 'Platinum'
  lastUsage: string
  favoriteStore: boolean
}

export const couponStoreOptions = [
  'Yaesu Store',
  'Yoyogi Store',
  'Machida Store',
  'Shinjuku Store',
  'Shibuya Store',
]

export const couponTypeOptions = [
  'General',
  'Birthday',
  'VIP Member',
  'First Visit',
]

export const customerGenderOptions = ['Male', 'Female']

export const customerAgeRangeOptions = [
  '18 - 25',
  '26 - 35',
  '36 - 45',
  '46+',
]

export const customerProfessionOptions = [
  'Ethical Hacker',
  'Software Tester',
  'Project Manager',
  'Software Developer',
  'UI/UX Designer',
  'Team Leader',
  'Scrum Master',
]

export const customerRegionOptions = [
  'Hokkaido',
  'Tokyo',
  'Osaka',
  'Kyoto',
  'Kanagawa',
]

export const customerRankOptions = [
  'Bronze',
  'Silver',
  'Gold',
  'Platinum',
]

export const formStepperCustomers: FormStepperCustomer[] = [
  {
    id: 'cust-1',
    memberCode: '2021-018',
    memberNumber: '1092039203920',
    name: 'Cristofer Mango',
    initials: 'CM',
    gender: 'Male',
    age: 24,
    profession: 'Ethical Hacker',
    region: 'Hokkaido',
    memberRank: 'Gold',
    lastUsage: '2024-06-15',
    favoriteStore: true,
  },
  {
    id: 'cust-2',
    memberCode: '2021-017',
    memberNumber: '1092039203921',
    name: 'Jennifer Summers',
    initials: 'JS',
    gender: 'Female',
    age: 27,
    profession: 'Software Tester',
    region: 'Tokyo',
    memberRank: 'Platinum',
    lastUsage: '2024-06-16',
    favoriteStore: true,
  },
  {
    id: 'cust-3',
    memberCode: '2021-012',
    memberNumber: '1092039203922',
    name: 'Justin Richardson',
    initials: 'JR',
    gender: 'Male',
    age: 34,
    profession: 'Project Manager',
    region: 'Osaka',
    memberRank: 'Silver',
    lastUsage: '2024-06-12',
    favoriteStore: false,
  },
  {
    id: 'cust-4',
    memberCode: '2021-021',
    memberNumber: '1092039203923',
    name: 'Nicholas Tanner',
    initials: 'NT',
    gender: 'Male',
    age: 29,
    profession: 'Software Developer',
    region: 'Hokkaido',
    memberRank: 'Gold',
    lastUsage: '2024-06-14',
    favoriteStore: true,
  },
  {
    id: 'cust-5',
    memberCode: '2021-010',
    memberNumber: '1092039203924',
    name: 'Crystal Mays',
    initials: 'CM',
    gender: 'Female',
    age: 25,
    profession: 'UI/UX Designer',
    region: 'Tokyo',
    memberRank: 'Gold',
    lastUsage: '2024-06-17',
    favoriteStore: true,
  },
  {
    id: 'cust-6',
    memberCode: '2021-022',
    memberNumber: '1092039203925',
    name: 'Mary Garcia',
    initials: 'MG',
    gender: 'Female',
    age: 38,
    profession: 'Team Leader',
    region: 'Kyoto',
    memberRank: 'Platinum',
    lastUsage: '2024-06-10',
    favoriteStore: false,
  },
  {
    id: 'cust-7',
    memberCode: '2021-025',
    memberNumber: '1092039203926',
    name: 'Megan Roberts',
    initials: 'MR',
    gender: 'Female',
    age: 31,
    profession: 'Scrum Master',
    region: 'Kanagawa',
    memberRank: 'Silver',
    lastUsage: '2024-06-11',
    favoriteStore: true,
  },
  {
    id: 'cust-8',
    memberCode: '2021-020',
    memberNumber: '1092039203927',
    name: 'Joseph Oliver',
    initials: 'JO',
    gender: 'Male',
    age: 22,
    profession: 'Software Developer',
    region: 'Hokkaido',
    memberRank: 'Bronze',
    lastUsage: '2024-06-09',
    favoriteStore: false,
  },
  {
    id: 'cust-9',
    memberCode: '2021-031',
    memberNumber: '1092039203928',
    name: 'Ronald Richards',
    initials: 'RR',
    gender: 'Male',
    age: 42,
    profession: 'Project Manager',
    region: 'Tokyo',
    memberRank: 'Gold',
    lastUsage: '2024-06-13',
    favoriteStore: true,
  },
  {
    id: 'cust-10',
    memberCode: '2021-032',
    memberNumber: '1092039203929',
    name: 'Eleanor Pena',
    initials: 'EP',
    gender: 'Female',
    age: 26,
    profession: 'UI/UX Designer',
    region: 'Osaka',
    memberRank: 'Platinum',
    lastUsage: '2024-06-18',
    favoriteStore: true,
  },
  {
    id: 'cust-11',
    memberCode: '2021-033',
    memberNumber: '1092039203930',
    name: 'Guy Hawkins',
    initials: 'GH',
    gender: 'Male',
    age: 48,
    profession: 'Team Leader',
    region: 'Kyoto',
    memberRank: 'Silver',
    lastUsage: '2024-06-05',
    favoriteStore: false,
  },
  {
    id: 'cust-12',
    memberCode: '2021-034',
    memberNumber: '1092039203931',
    name: 'Bessie Cooper',
    initials: 'BC',
    gender: 'Female',
    age: 23,
    profession: 'Software Tester',
    region: 'Kanagawa',
    memberRank: 'Bronze',
    lastUsage: '2024-06-16',
    favoriteStore: true,
  },
]
