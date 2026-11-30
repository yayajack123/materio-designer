export interface LocalizedCategoryName {
  en: string
  id: string
  tw: string
}

export interface CategorySubItem {
  id: string
  names: LocalizedCategoryName
  image: string
}

export interface CategoryItem {
  id: string
  names: LocalizedCategoryName
  image: string
  subcategories: CategorySubItem[]
}

const createInitialCategories = (): CategoryItem[] => [
  {
    id: 'cat-1',
    names: { en: 'Electronik', id: 'Elektronik', tw: '電子產品' },
    image: '/images/categories/cat-1.png',
    subcategories: [
      { id: 'sub-1-1', names: { en: 'Hanphone / Gadget', id: 'Handphone / Gadget', tw: '手機 / 3C配件' }, image: '/images/categories/cat-1.png' },
      { id: 'sub-1-2', names: { en: 'Headset Bluetooth', id: 'Headset Bluetooth', tw: '藍牙耳機' }, image: '/images/categories/cat-2.png' },
      { id: 'sub-1-3', names: { en: 'Headset Kabel', id: 'Headset Kabel', tw: '有線耳機' }, image: '/images/categories/cat-3.png' },
      { id: 'sub-1-4', names: { en: 'Jam Tangan', id: 'Jam Tangan', tw: '手錶' }, image: '/images/categories/cat-4.png' },
    ],
  },
  {
    id: 'cat-2',
    names: { en: 'Makanan & Minuman', id: 'Makanan & Minuman', tw: '食品與飲料' },
    image: '/images/categories/cat-2.png',
    subcategories: [
      { id: 'sub-2-1', names: { en: 'Snacks', id: 'Camilan', tw: '零食' }, image: '/images/categories/cat-2.png' },
      { id: 'sub-2-2', names: { en: 'Beverages', id: 'Minuman', tw: '飲料' }, image: '/images/categories/cat-3.png' },
    ],
  },
  {
    id: 'cat-3',
    names: { en: 'Kebutuhan Harian', id: 'Kebutuhan Harian', tw: '日用品' },
    image: '/images/categories/cat-3.png',
    subcategories: [
      { id: 'sub-3-1', names: { en: 'Groceries', id: 'Sembako', tw: '雜貨' }, image: '/images/categories/cat-3.png' },
      { id: 'sub-3-2', names: { en: 'Home Care', id: 'Perawatan Rumah', tw: '居家清潔' }, image: '/images/categories/cat-4.png' },
    ],
  },
  {
    id: 'cat-4',
    names: { en: 'Kecantikan', id: 'Kecantikan', tw: '美妝保養' },
    image: '/images/categories/cat-4.png',
    subcategories: [
      { id: 'sub-4-1', names: { en: 'Skincare', id: 'Perawatan Kulit', tw: '護膚品' }, image: '/images/categories/cat-4.png' },
      { id: 'sub-4-2', names: { en: 'Makeup', id: 'Riasan', tw: '彩妝' }, image: '/images/categories/cat-5.png' },
    ],
  },
  {
    id: 'cat-5',
    names: { en: 'Aksesoris Wanita', id: 'Aksesoris Wanita', tw: '女性飾品' },
    image: '/images/categories/cat-5.png',
    subcategories: [
      { id: 'sub-5-1', names: { en: 'Bags & Wallets', id: 'Tas & Dompet', tw: '包包與錢包' }, image: '/images/categories/cat-5.png' },
      { id: 'sub-5-2', names: { en: 'Jewelry', id: 'Perhiasan', tw: '飾品' }, image: '/images/categories/cat-6.png' },
    ],
  },
  {
    id: 'cat-6',
    names: { en: 'Pakaian', id: 'Pakaian', tw: '服飾' },
    image: '/images/categories/cat-6.png',
    subcategories: [
      { id: 'sub-6-1', names: { en: 'Tops', id: 'Atasan', tw: '上衣' }, image: '/images/categories/cat-6.png' },
      { id: 'sub-6-2', names: { en: 'Outerwear', id: 'Luaran', tw: '外套' }, image: '/images/categories/cat-7.png' },
    ],
  },
  {
    id: 'cat-7',
    names: { en: 'Travel', id: 'Travel', tw: '旅遊用品' },
    image: '/images/categories/cat-7.png',
    subcategories: [
      { id: 'sub-7-1', names: { en: 'Backpacks', id: 'Tas Ransel', tw: '後背包' }, image: '/images/categories/cat-7.png' },
      { id: 'sub-7-2', names: { en: 'Travel Organizers', id: 'Organizer Travel', tw: '收納包' }, image: '/images/categories/cat-8.png' },
    ],
  },
  {
    id: 'cat-8',
    names: { en: 'Olahraga & Kesehatan', id: 'Olahraga & Kesehatan', tw: '運動與健康' },
    image: '/images/categories/cat-8.png',
    subcategories: [
      { id: 'sub-8-1', names: { en: 'Fitness Gear', id: 'Alat Kebugaran', tw: '健身器材' }, image: '/images/categories/cat-8.png' },
      { id: 'sub-8-2', names: { en: 'Supplements', id: 'Suplemen', tw: '保健品' }, image: '/images/categories/cat-1.png' },
    ],
  },
]

export function useCategoryTemplateDemo() {
  const categories = useState<CategoryItem[]>('category-template-demo-list', createInitialCategories)

  const getCategoryById = (id: string) =>
    categories.value.find(item => item.id === id)

  const reorderCategories = (fromId: string, toId: string) => {
    if (fromId === toId) return
    const list = [...categories.value]
    const fromIndex = list.findIndex(item => item.id === fromId)
    const toIndex = list.findIndex(item => item.id === toId)
    if (fromIndex === -1 || toIndex === -1) return
    const [moved] = list.splice(fromIndex, 1)
    list.splice(toIndex, 0, moved)
    categories.value = list
  }

  const upsertCategory = (payload: { id?: string; names: LocalizedCategoryName; image: string }) => {
    if (payload.id) {
      const target = categories.value.find(item => item.id === payload.id)
      if (!target) return null
      target.names = { ...payload.names }
      target.image = payload.image || target.image
      return target
    }

    const created: CategoryItem = {
      id: `cat-${Date.now()}`,
      names: { ...payload.names },
      image: payload.image || '/images/categories/cat-1.png',
      subcategories: [],
    }
    categories.value = [...categories.value, created]
    return created
  }

  const deleteCategory = (id: string) => {
    categories.value = categories.value.filter(item => item.id !== id)
  }

  const reorderSubcategories = (categoryId: string, fromId: string, toId: string) => {
    if (fromId === toId) return
    const category = getCategoryById(categoryId)
    if (!category) return
    const list = [...category.subcategories]
    const fromIndex = list.findIndex(item => item.id === fromId)
    const toIndex = list.findIndex(item => item.id === toId)
    if (fromIndex === -1 || toIndex === -1) return
    const [moved] = list.splice(fromIndex, 1)
    list.splice(toIndex, 0, moved)
    category.subcategories = list
  }

  const upsertSubcategory = (
    categoryId: string,
    payload: { id?: string; names: LocalizedCategoryName; image: string },
  ) => {
    const category = getCategoryById(categoryId)
    if (!category) return null

    if (payload.id) {
      const target = category.subcategories.find(item => item.id === payload.id)
      if (!target) return null
      target.names = { ...payload.names }
      target.image = payload.image || target.image
      return target
    }

    const created: CategorySubItem = {
      id: `sub-${Date.now()}`,
      names: { ...payload.names },
      image: payload.image || category.image || '/images/categories/cat-1.png',
    }
    category.subcategories = [...category.subcategories, created]
    return created
  }

  const deleteSubcategory = (categoryId: string, subId: string) => {
    const category = getCategoryById(categoryId)
    if (!category) return
    category.subcategories = category.subcategories.filter(item => item.id !== subId)
  }

  return {
    categories,
    getCategoryById,
    reorderCategories,
    upsertCategory,
    deleteCategory,
    reorderSubcategories,
    upsertSubcategory,
    deleteSubcategory,
  }
}
