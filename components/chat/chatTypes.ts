import avatar1 from '~/assets/images/avatars/avatar-1.png'
import avatar2 from '~/assets/images/avatars/avatar-2.png'
import avatar3 from '~/assets/images/avatars/avatar-3.png'
import avatar4 from '~/assets/images/avatars/avatar-4.png'
import avatar5 from '~/assets/images/avatars/avatar-5.png'
import avatar6 from '~/assets/images/avatars/avatar-6.png'
import avatar7 from '~/assets/images/avatars/avatar-7.png'
import avatar8 from '~/assets/images/avatars/avatar-8.png'
import avatar9 from '~/assets/images/avatars/avatar-9.png'
import avatar10 from '~/assets/images/avatars/avatar-10.png'

export interface ChatProduct {
  id: string
  name: string
  sku: string
  variant: string
  price: string
  priceValue: number
  stock: number
  category: string
  image: string
}

export interface ChatInvoice {
  id: string
  status: 'Finished' | 'Processing' | 'Pending'
  itemsSummary: string
  itemCount: number
  total: string
  totalValue: number
  date: string
  image: string
}

export interface ChatTemplate {
  id: string
  title: string
  text: string
}

export interface ChatReplyRef {
  senderName: string
  snippet: string
}

export interface ChatImageAttachment {
  id: string
  url: string
  alt: string
}

export interface ChatMessage {
  id: string
  text?: string
  outgoing: boolean
  senderName?: string
  time: string
  reply?: ChatReplyRef
  deletedBy?: string
  products?: ChatProduct[]
  invoice?: ChatInvoice
  images?: ChatImageAttachment[]
}

export interface ChatConversation {
  id: string
  name: string
  avatar?: string
  role: string
  since: string
  email: string
  phone: string
  preview: string
  date: string
  unread: boolean
  messages: ChatMessage[]
}

export const INITIAL_CHAT_PRODUCTS: ChatProduct[] = [
  {
    id: 'prod-1',
    name: 'Night Cream Essence',
    sku: 'INW-00101',
    variant: '200 ML',
    price: 'NT 400.00',
    priceValue: 400,
    stock: 84,
    category: 'Skincare',
    image: '/images/news/skincare.png',
  },
  {
    id: 'prod-2',
    name: 'Popcorn seasoning',
    sku: 'INW-00123',
    variant: '120 g',
    price: 'NT 25.00',
    priceValue: 25,
    stock: 250,
    category: 'Pantry',
    image: '/images/products/popcorn.png',
  },
  {
    id: 'prod-3',
    name: 'Secret Stadium Sauce',
    sku: 'INW-00124',
    variant: '350 ML',
    price: 'NT 65.00',
    priceValue: 65,
    stock: 140,
    category: 'Sauces',
    image: '/images/products/teriyaki.png',
  },
  {
    id: 'prod-4',
    name: 'Ruffles',
    sku: 'INW-00125',
    variant: '184 g',
    price: 'NT 45.00',
    priceValue: 45,
    stock: 190,
    category: 'Snacks',
    image: '/images/products/ruffles.png',
  },
  {
    id: 'prod-5',
    name: 'Easy Cheese',
    sku: 'INW-00126',
    variant: '226 g',
    price: 'NT 85.00',
    priceValue: 85,
    stock: 92,
    category: 'Snacks',
    image: '/images/products/easy-cheese.png',
  },
  {
    id: 'prod-6',
    name: 'Teriyaki sauce',
    sku: 'INW-00127',
    variant: '250 ML',
    price: 'NT 55.00',
    priceValue: 55,
    stock: 120,
    category: 'Sauces',
    image: '/images/products/teriyaki.png',
  },
  {
    id: 'prod-7',
    name: 'Doritos',
    sku: 'INW-00128',
    variant: '198 g',
    price: 'NT 48.00',
    priceValue: 48,
    stock: 310,
    category: 'Snacks',
    image: '/images/products/doritos.png',
  },
  {
    id: 'prod-8',
    name: 'White pepper',
    sku: 'INW-00129',
    variant: '80 g',
    price: 'NT 32.00',
    priceValue: 32,
    stock: 175,
    category: 'Pantry',
    image: '/images/products/white-pepper.png',
  },
  {
    id: 'prod-9',
    name: 'Magnetic Paper Clip',
    sku: 'INW-00130',
    variant: 'Pack of 50',
    price: 'NT 25.00',
    priceValue: 25,
    stock: 250,
    category: 'Stationery',
    image: '/images/products/paper-clip.png',
  },
]

export const INITIAL_CHAT_INVOICES: ChatInvoice[] = [
  {
    id: 'INV/19023/213232',
    status: 'Finished',
    itemsSummary: 'x1 BBQ Sauce, x2 Handbody Lotion, x4 Rice',
    itemCount: 7,
    total: 'NT 250.00',
    totalValue: 250,
    date: 'Apr 10, 2026',
    image: '/images/orders/popcorn.png',
  },
  {
    id: 'INV/19023/213245',
    status: 'Processing',
    itemsSummary: 'x2 Night Cream Essence, x1 Facial Mist',
    itemCount: 3,
    total: 'NT 840.00',
    totalValue: 840,
    date: 'Apr 12, 2026',
    image: '/images/news/skincare.png',
  },
  {
    id: 'INV/19023/213258',
    status: 'Pending',
    itemsSummary: 'x3 Ruffles, x2 Doritos, x1 Easy Cheese',
    itemCount: 6,
    total: 'NT 316.00',
    totalValue: 316,
    date: 'Apr 14, 2026',
    image: '/images/orders/addon.png',
  },
  {
    id: 'INV/19023/213271',
    status: 'Finished',
    itemsSummary: 'x1 Canvas Backpack, x2 Magnetic Paper Clip',
    itemCount: 3,
    total: 'NT 590.00',
    totalValue: 590,
    date: 'Apr 15, 2026',
    image: '/images/orders/backpack.png',
  },
  {
    id: 'INV/19023/213289',
    status: 'Processing',
    itemsSummary: 'x4 Popcorn seasoning, x2 Teriyaki sauce',
    itemCount: 6,
    total: 'NT 210.00',
    totalValue: 210,
    date: 'Apr 17, 2026',
    image: '/images/products/popcorn.png',
  },
]

export const INITIAL_CHAT_TEMPLATES: ChatTemplate[] = [
  {
    id: 'tpl-1',
    title: 'Order',
    text: 'Your order is already processed in our warehouse. Please wait for the tracking update.',
  },
  {
    id: 'tpl-2',
    title: 'Shipping',
    text: 'Your package is on its way and should arrive soon.',
  },
  {
    id: 'tpl-3',
    title: 'Delivery',
    text: 'Your order has been delivered to your address. Enjoy!',
  },
  {
    id: 'tpl-4',
    title: 'Returns',
    text: 'If you are not satisfied, initiate a return within 30 days.',
  },
  {
    id: 'tpl-5',
    title: 'Support',
    text: 'Need help? Contact our support team for assistance.',
  },
]

export function createInitialConversations(): ChatConversation[] {
  const nightCream = INITIAL_CHAT_PRODUCTS[0]
  const invoiceFinished = INITIAL_CHAT_INVOICES[0]

  return [
    {
      id: 'chat-1',
      name: 'Felecia Rower',
      avatar: avatar1,
      role: 'General User',
      since: 'User since August 2024',
      email: 'felecia_rower@email.com',
      phone: '+1(123) 456 - 7890',
      preview: 'I will purchase it for sure. 👍',
      date: 'Apr 10, 20:30',
      unread: true,
      messages: [
        {
          id: 'm-101',
          text: 'Hello, anything we can help you with today?',
          outgoing: true,
          senderName: 'Admin 1',
          time: '1:15 PM',
        },
        {
          id: 'm-102',
          text: 'Hey, I want to ask about my order progress?',
          outgoing: false,
          time: '1:15 PM',
        },
        {
          id: 'm-103',
          text: 'Great! Can I get a tracking number once it ships?',
          outgoing: false,
          time: '1:15 PM',
        },
        {
          id: 'm-104',
          text: 'Absolutely! Here is your latest invoice and recommended item.',
          outgoing: true,
          senderName: 'Admin 1',
          time: '1:16 PM',
          reply: {
            senderName: 'Felecia Rower',
            snippet: 'Hey, I want to ask about my order progress?',
          },
        },
        {
          id: 'm-105',
          outgoing: true,
          senderName: 'Admin 1',
          time: '1:16 PM',
          invoice: invoiceFinished,
        },
        {
          id: 'm-106',
          outgoing: true,
          senderName: 'Admin 1',
          time: '1:16 PM',
          deletedBy: 'Admin A',
        },
        {
          id: 'm-107',
          text: 'I will purchase it for sure. 👍',
          outgoing: false,
          time: '1:17 PM',
        },
      ],
    },
    {
      id: 'chat-2',
      name: 'Jonas Meyer',
      avatar: avatar2,
      role: 'General User',
      since: 'User since November 2024',
      email: 'jonas.meyer@email.com',
      phone: '+1(234) 567 - 8910',
      preview: 'Looking forward to trying it out!',
      date: 'Apr 11, 14:00',
      unread: true,
      messages: [
        {
          id: 'm-201',
          text: 'Hello, anything we can help?',
          outgoing: true,
          senderName: 'Admin 1',
          time: '1:15 PM',
        },
        {
          id: 'm-202',
          text: 'I wanna ask about this product',
          outgoing: false,
          time: '1:15 PM',
          images: [{ id: 'img-202', url: '/images/news/skincare.png', alt: 'Night Cream Essence photo' }],
          products: [nightCream],
        },
        {
          id: 'm-203',
          text: 'That product is still available. Check out now for the best price!',
          outgoing: true,
          senderName: 'Admin 1',
          time: '1:16 PM',
        },
      ],
    },
    {
      id: 'chat-3',
      name: 'Sophie Chen',
      avatar: avatar3,
      role: 'VIP Member',
      since: 'User since March 2024',
      email: 'sophie.chen@email.com',
      phone: '+886 912 345 678',
      preview: 'Count me in, sounds great!',
      date: 'Apr 12, 09:15',
      unread: false,
      messages: [
        {
          id: 'm-301',
          text: 'Count me in, sounds great!',
          outgoing: false,
          time: '9:15 AM',
        },
      ],
    },
    {
      id: 'chat-4',
      name: 'Marcus Lee',
      avatar: avatar4,
      role: 'General User',
      since: 'User since January 2025',
      email: 'marcus.lee@email.com',
      phone: '+1(415) 890 - 2311',
      preview: 'I have some questions about the features.',
      date: 'Apr 13, 11:45',
      unread: false,
      messages: [
        {
          id: 'm-401',
          text: 'I have some questions about the features.',
          outgoing: false,
          time: '11:45 AM',
        },
      ],
    },
    {
      id: 'chat-5',
      name: 'Amara Costa',
      avatar: avatar5,
      role: 'General User',
      since: 'User since June 2024',
      email: 'amara.costa@email.com',
      phone: '+1(305) 642 - 9087',
      preview: 'Is there a discount for early buyers?',
      date: 'Apr 14, 16:30',
      unread: true,
      messages: [
        {
          id: 'm-501',
          text: 'Is there a discount for early buyers?',
          outgoing: false,
          time: '4:30 PM',
        },
      ],
    },
    {
      id: 'chat-6',
      name: "Liam O'Reilly",
      avatar: avatar6,
      role: 'General User',
      since: 'User since September 2024',
      email: 'liam.oreilly@email.com',
      phone: '+353 87 654 3210',
      preview: "Can't wait to see the final product!",
      date: 'Apr 15, 19:00',
      unread: false,
      messages: [
        {
          id: 'm-601',
          text: "Can't wait to see the final product!",
          outgoing: false,
          time: '7:00 PM',
        },
      ],
    },
    {
      id: 'chat-7',
      name: 'Zara Khan',
      avatar: avatar7,
      role: 'VIP Member',
      since: 'User since February 2024',
      email: 'zara.khan@email.com',
      phone: '+44 7700 900123',
      preview: 'This is exactly what I need!',
      date: 'Apr 16, 08:20',
      unread: true,
      messages: [
        {
          id: 'm-701',
          text: 'This is exactly what I need!',
          outgoing: false,
          time: '8:20 AM',
        },
      ],
    },
    {
      id: 'chat-8',
      name: 'Derek Wong',
      avatar: avatar8,
      role: 'General User',
      since: 'User since October 2024',
      email: 'derek.wong@email.com',
      phone: '+886 933 221 100',
      preview: 'Great initiative! How can I help?',
      date: 'Apr 17, 13:05',
      unread: false,
      messages: [
        {
          id: 'm-801',
          text: 'Great initiative! How can I help?',
          outgoing: false,
          time: '1:05 PM',
        },
      ],
    },
    {
      id: 'chat-9',
      name: 'Maya Patel',
      avatar: avatar9,
      role: 'General User',
      since: 'User since December 2024',
      email: 'maya.patel@email.com',
      phone: '+1(646) 555 - 0198',
      preview: "I'm in! Let's make this happen.",
      date: 'Apr 18, 21:10',
      unread: false,
      messages: [
        {
          id: 'm-901',
          text: "I'm in! Let's make this happen.",
          outgoing: false,
          time: '9:10 PM',
        },
      ],
    },
    {
      id: 'chat-10',
      name: 'Ethan Brooks',
      avatar: avatar10,
      role: 'General User',
      since: 'User since February 2025',
      email: 'ethan.brooks@email.com',
      phone: '+1(206) 555 - 0144',
      preview: 'I hope to see more updates soon.',
      date: 'Apr 19, 15:40',
      unread: false,
      messages: [
        {
          id: 'm-1001',
          text: 'I hope to see more updates soon.',
          outgoing: false,
          time: '3:40 PM',
        },
      ],
    },
  ]
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function getMessageSnippet(message: ChatMessage): string {
  if (message.deletedBy) return `This message is deleted by ${message.deletedBy}`
  if (message.text?.trim()) return message.text.trim()
  if (message.products?.length) return `Product: ${message.products.map(p => p.name).join(', ')}`
  if (message.invoice) return `Invoice: ${message.invoice.id}`
  if (message.images?.length) return message.images.length > 1 ? `${message.images.length} images` : 'Image attachment'
  return 'Message'
}
