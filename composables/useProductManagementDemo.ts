export interface VariantOptionLevel {
  id: string
  name: string
  values: string[]
  photos?: Record<string, string>
}

export interface VariantAddonSetting {
  productId: string
  price: number
  maxQty: number
}

export interface ProductVariant {
  id: string
  name: string
  sku: string
  price: number
  originalPrice: number | null
  distributorPrice?: number | null
  variantPoint?: number
  discountActive?: boolean
  discountPrice?: number | null
  onHand: number
  forecasted: number
  active: boolean
  main: boolean
  minOrderTotalPrice?: number | null
  minOrder?: number
  maxOrder?: number
  allowPointUsage?: boolean
  addons?: VariantAddonSetting[]
}

export interface DemoProduct {
  id: string
  name: string
  sku: string
  image: string
  images?: string[]
  videoUrl?: string
  category: string
  subcategories?: string[]
  description?: string
  price: number
  originalPrice: number | null
  distributorPrice?: number | null
  discountEnabled?: boolean
  discountPrice?: number | null
  discountPercent?: number | null
  onHand: number
  forecasted: number
  active: boolean
  orders: number
  hasVariants?: boolean
  variantLevels?: VariantOptionLevel[]
  variantPhotoEnabled?: boolean
  variantDiscountEnabled?: boolean
  frozenVariantIds?: string[]
  frozenDeliveryFee?: number | null
  addonIds?: string[]
  frequentlyPurchasedIds?: string[]
  frozenDelivery?: boolean
  freeDeliveryMinimarket?: boolean
  paymentMethods?: string[]
  minOrderTotalPrice?: number | null
  minOrder?: number
  maxOrder?: number
  productPoint?: number
  allowPointUsage?: boolean
  variants: ProductVariant[]
}

export interface CategoryGroup {
  name: string
  subcategories: string[]
}

export const PRODUCT_CATEGORY_TREE: CategoryGroup[] = [
  {
    name: 'Clothing',
    subcategories: ['T-Shirts', 'Shirts & Tops', 'Jeans & Pants', 'Outerwear', 'Accessories'],
  },
  {
    name: 'Snacks',
    subcategories: ['Potato Chips', 'Crackers & Biscuits', 'Nuts & Seeds', 'Candy & Chocolate', 'Dried Snacks'],
  },
  {
    name: 'Groceries',
    subcategories: ['Sauces & Condiments', 'Spices & Seasonings', 'Instant Desserts', 'Beverages', 'Dairy & Cheese', 'Pantry Staples'],
  },
  {
    name: 'Stationery',
    subcategories: ['Paper Clips & Fasteners', 'Notebooks & Pads', 'Pens & Markers', 'Desk Organizers', 'Folders & Binders'],
  },
]

export interface ProductReview {
  id: string
  productId: string
  name: string
  avatar: string
  rating: number
  date: string
  text: string
  media: string[]
  reply: string
}

export const productImage = (name: string) => `/images/products/${name}.png`
export const productMoney = (value: number) => `NT ${value.toFixed(2)}`
export const productStock = (product: DemoProduct, key: 'onHand' | 'forecasted') =>
  product.variants.length ? product.variants.reduce((total, variant) => total + variant[key], 0) : product[key]
export const productDiscounted = (product: DemoProduct) => [product, ...product.variants]
  .some(item => item.originalPrice !== null && item.price < item.originalPrice)

export const useProductManagementDemo = () => {
  const products = useState<DemoProduct[]>('materio-product-management-v1', () => {
    const row = (id: string, name: string, image: string, category: string, sku: string, price = 25): DemoProduct => ({
      id, name, image: productImage(image), category, sku, price, originalPrice: null,
      onHand: 250, forecasted: 250, active: true, orders: 300, variants: [],
    })
    const variant = (id: string, name: string, sku: string, onHand: number, forecasted = onHand): ProductVariant => ({
      id, name, sku, price: 25, originalPrice: null, onHand, forecasted, active: true, main: false,
    })
    return [
      {
        ...row('shirt', 'Exfore Shirt', 'shirt', 'Clothing', 'EXF-001'),
        subcategories: ['T-Shirts'],
        hasVariants: true,
        variantPhotoEnabled: true,
        variantDiscountEnabled: false,
        frozenDelivery: true,
        frozenDeliveryFee: 180,
        frozenVariantIds: ['shirt-white-xl', 'shirt-black-s'],
        variantLevels: [
          {
            id: 'level-color',
            name: 'Color',
            values: ['White', 'Black', 'Cream'],
            photos: {
              White: productImage('shirt'),
            },
          },
          {
            id: 'level-size',
            name: 'Size',
            values: ['XL', 'S'],
          },
        ],
        variants: [
          { ...variant('shirt-white-xl', 'White, XL', 'MMK02-LKE-100003', 100), main: true, originalPrice: 50, distributorPrice: 25, variantPoint: 0, minOrderTotalPrice: 180, minOrder: 1, maxOrder: 10, addons: [{ productId: 'ruffles', price: 0, maxQty: 1 }] },
          { ...variant('shirt-black-s', 'Black, S', 'JPG01-MND-100001', 50, 0), active: false, distributorPrice: 25, variantPoint: 0 },
          { ...variant('shirt-cream-s', 'Cream, S', 'AXO01-KGO-100014', 50), distributorPrice: 25, variantPoint: 0 },
          { ...variant('shirt-white-s', 'White, S', 'SSS01-BNV-100013', 100), price: 20, originalPrice: 50, distributorPrice: 20, variantPoint: 0, discountActive: true, discountPrice: 20 },
        ],
      },
      { ...row('ruffles', 'Ruffles', 'ruffles', 'Snacks', 'RUF-001', 40.25), originalPrice: 100 },
      {
        ...row('nutri-jell', 'Nutri Jell', 'nutri-jell', 'Groceries', 'INW-00123'),
        subcategories: ['Instant Desserts'],
        hasVariants: true,
        variantLevels: [
          { id: 'level-flavor', name: 'Flavor', values: ['Coklat', 'Leci'] },
        ],
        variants: [
          { ...variant('jell-chocolate', 'Coklat', 'JPG02-JKD-100002', 25, 250), main: true, distributorPrice: 25, variantPoint: 0 },
          { ...variant('jell-lychee', 'Leci', 'OPE02-TFC-100006', 75, 250), distributorPrice: 25, variantPoint: 0 },
        ],
      },
      {
        ...row('easy-cheese', 'Easy Cheese', 'easy-cheese', 'Groceries', 'CHS-001'),
        subcategories: ['Dairy & Cheese'],
        hasVariants: true,
        active: false,
        variantLevels: [
          { id: 'level-variant', name: 'Variant', values: ['Original'] },
        ],
        variants: [
          { ...variant('cheese-original', 'Original', 'CHS-ORIGINAL', 250), main: true, distributorPrice: 25, variantPoint: 0 },
        ],
      },
      row('teriyaki', 'Teriyaki sauce', 'teriyaki', 'Groceries', 'MCV01-JCL-100008'),
      row('doritos', 'Doritos', 'doritos', 'Snacks', 'SPX02-BNV-100012'),
      row('white-pepper', 'White pepper', 'white-pepper', 'Groceries', 'WHP-001'),
      row('paper-clip', 'Magnetic Paper Clip', 'paper-clip', 'Stationery', 'JEO12-WER-100005'),
      { ...row('popcorn', 'Popcorn Seasoning', 'popcorn', 'Groceries', 'FH0801232'), onHand: 0, forecasted: 20 },
    ]
  })
  const reviews = useState<ProductReview[]>('materio-product-reviews-v1', () => {
    const people = [
      ['Craig Levin', 'craig', 'Definitely bang for your buck!'],
      ['Gustavo Vaccaro', 'gustavo', 'Product is great! As described. 5 stars.'],
      ['Emery Lipshutz', 'emery', 'My wife bought me this for my birthday and I love it.'],
      ['Giana Dias', 'giana', 'Good quality! Definitely a steal!'],
      ['Cristofer Curtis', 'cristofer', 'Great value for money.'],
    ]
    return ['popcorn', 'shirt', 'ruffles'].flatMap(productId => people.map(([name, avatar, text], index) => ({
      id: `${productId}-review-${index}`, productId, name, avatar: productImage(avatar), rating: index === 4 ? 4 : 5,
      date: '2026-08-24', text,
      media: index === 0 ? [productImage('review-1'), productImage('review-2'), productImage('review-2')] : [],
      reply: index === 0 ? 'Thank you for shopping with us. Follow our store for product updates and offers.' : '',
    })))
  })
  return { products, reviews }
}
