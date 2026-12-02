import type { RouteLocationRaw } from 'vue-router'

export type ShowcaseDomainId = 'ecommerce' | 'booking' | 'edutech'

export interface ShowcaseDomainMeta {
  id: ShowcaseDomainId
  label: string
  description: string
  icon: string
  color: 'primary' | 'info' | 'success'
}

export interface ShowcaseItem {
  id: string
  title: string
  description: string
  domain: ShowcaseDomainId
  icon: string
  to: RouteLocationRaw
  routeLabel: string
  tags: string[]
  matchPaths: string[]
}

export const SHOWCASE_DOMAINS: ShowcaseDomainMeta[] = [
  {
    id: 'ecommerce',
    label: 'E-commerce',
    description: 'Storefront operations, catalog management, orders, customer membership, live chat, and editorial content.',
    icon: 'ri-shopping-bag-3-line',
    color: 'primary',
  },
  {
    id: 'booking',
    label: 'Booking Management',
    description: 'Interactive scheduling, availability slots, and reservation management workflows.',
    icon: 'ri-calendar-check-line',
    color: 'info',
  },
  {
    id: 'edutech',
    label: 'Edutech',
    description: 'Teacher dashboards, student directories, classes, attendance tracking, assessments, journals, and marketing builders.',
    icon: 'ri-graduation-cap-line',
    color: 'success',
  },
]

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  // E-commerce
  {
    id: 'digital-dashboard',
    title: 'Dashboard',
    description: 'KPI overview, revenue analytics, sales trends, and operational widgets for digital commerce.',
    domain: 'ecommerce',
    icon: 'ri-dashboard-line',
    to: { name: 'page-template-digital-dashboard' },
    routeLabel: '/page-template/digital-dashboard',
    tags: ['Analytics', 'KPI Cards', 'Charts'],
    matchPaths: ['/page-template/digital-dashboard'],
  },
  {
    id: 'order',
    title: 'Order',
    description: 'Order listing table with status tabs, filters, and order detail inspection drawer/view.',
    domain: 'ecommerce',
    icon: 'ri-shopping-cart-2-line',
    to: { name: 'page-template-order' },
    routeLabel: '/page-template/order',
    tags: ['UiTableView', 'Status Tabs', 'Detail'],
    matchPaths: ['/page-template/order'],
  },
  {
    id: 'product',
    title: 'Product',
    description: 'Product catalog listing, product creation form, variant management drawer, and customer reviews.',
    domain: 'ecommerce',
    icon: 'ri-box-3-line',
    to: { name: 'page-template-product-management' },
    routeLabel: '/page-template/product-management',
    tags: ['Catalog', 'Variants', 'Form Drawer'],
    matchPaths: ['/page-template/product-management'],
  },
  {
    id: 'category',
    title: 'Category',
    description: 'Product category hierarchy listing, modal creation dialog, and category detail view.',
    domain: 'ecommerce',
    icon: 'ri-price-tag-3-line',
    to: { name: 'page-template-category' },
    routeLabel: '/page-template/category',
    tags: ['Taxonomy', 'Dialog', 'CRUD'],
    matchPaths: ['/page-template/category'],
  },
  {
    id: 'membership',
    title: 'Membership',
    description: 'Customer loyalty directory with member detail tabs, point history, referrals, and saved addresses.',
    domain: 'ecommerce',
    icon: 'ri-vip-crown-line',
    to: { name: 'page-template-membership' },
    routeLabel: '/page-template/membership',
    tags: ['CRM', 'Tabs', 'Loyalty'],
    matchPaths: ['/page-template/membership'],
  },
  {
    id: 'chat',
    title: 'Chat',
    description: 'Omnichannel customer support inbox with conversation list, message bubbles, invoice & product sharing.',
    domain: 'ecommerce',
    icon: 'ri-chat-3-line',
    to: { name: 'page-template-chat' },
    routeLabel: '/page-template/chat',
    tags: ['Messaging', 'Split View', 'Dialogs'],
    matchPaths: ['/page-template/chat'],
  },
  {
    id: 'news',
    title: 'News',
    description: 'Editorial article management with listing table, rich text composer, and article detail view.',
    domain: 'ecommerce',
    icon: 'ri-newspaper-line',
    to: { name: 'page-template-news' },
    routeLabel: '/page-template/news',
    tags: ['CMS', 'TiptapEditor', 'CRUD'],
    matchPaths: ['/page-template/news'],
  },

  // Booking Management
  {
    id: 'booking-calendar',
    title: 'Booking Calendar',
    description: 'Resource and appointment calendar view with date navigation, slot filters, and booking details.',
    domain: 'booking',
    icon: 'ri-calendar-event-line',
    to: { name: 'page-template-booking-calendar' },
    routeLabel: '/page-template/booking-calendar',
    tags: ['Calendar', 'Schedule', 'Reservations'],
    matchPaths: ['/page-template/booking-calendar'],
  },
  {
    id: 'sport-arena',
    title: 'Sport Arena',
    description: 'Sport arena catalog, basic & location settings, operating hours, session intervals, and per-day pricing.',
    domain: 'booking',
    icon: 'ri-basketball-line',
    to: { name: 'page-template-sports' },
    routeLabel: '/page-template/sports',
    tags: ['Catalog', 'Detail Tabs', 'Session Pricing'],
    matchPaths: ['/page-template/sports'],
  },

  {
    id: 'chat-content-decision-maker',
    title: 'Chat Content Decision Maker',
    description: 'Manage chatbot topics, opening messages, nested decisions, back actions, and support handoffs.',
    domain: 'booking',
    icon: 'ri-node-tree',
    to: { name: 'page-template-chat-content' },
    routeLabel: '/page-template/chat-content',
    tags: ['Chatbot', 'Decision Tree', 'Content'],
    matchPaths: ['/page-template/chat-content'],
  },

  // Edutech
  {
    id: 'academy-login',
    title: 'Academy login',
    description: 'Centered staff and teacher login with password visibility, remember me, and account recovery guidance.',
    domain: 'edutech',
    icon: 'ri-login-circle-line',
    to: { name: 'academy-login' },
    routeLabel: '/academy-login',
    tags: ['Authentication', 'Staff', 'Teacher'],
    matchPaths: ['/academy-login'],
  },
  {
    id: 'dashboard-teacher',
    title: 'Teacher Dashboard',
    description: 'Daily teaching overview with upcoming classes, attendance summary, and quick actions.',
    domain: 'edutech',
    icon: 'ri-home-smile-line',
    to: { name: 'dashboard-teacher' },
    routeLabel: '/dashboard-teacher',
    tags: ['Dashboard', 'Teacher', 'KPI'],
    matchPaths: ['/dashboard-teacher'],
  },
  {
    id: 'students',
    title: 'Students',
    description: 'Student roster with search, status filtering, and drill-down access to individual learning profiles.',
    domain: 'edutech',
    icon: 'ri-user-line',
    to: { name: 'students' },
    routeLabel: '/students',
    tags: ['Directory', 'Table', 'Detail Flow'],
    matchPaths: ['/students', '/student-detail', '/students/'],
  },
  {
    id: 'classes',
    title: 'Classes',
    description: 'Class groups listing with schedules, assigned instructors, capacity, and enrollment status.',
    domain: 'edutech',
    icon: 'ri-group-line',
    to: { name: 'classes' },
    routeLabel: '/classes',
    tags: ['Classes', 'Schedule', 'Listing'],
    matchPaths: ['/classes'],
  },
  {
    id: 'course',
    title: 'Course',
    description: 'Course catalog and curriculum overview for managing levels, books, and learning tracks.',
    domain: 'edutech',
    icon: 'ri-book-open-line',
    to: { name: 'course' },
    routeLabel: '/course',
    tags: ['Curriculum', 'Catalog'],
    matchPaths: ['/course'],
  },
  {
    id: 'attendance',
    title: 'Attendance',
    description: 'Class attendance log across sessions with status filtering and drill-down to session check-in detail.',
    domain: 'edutech',
    icon: 'ri-checkbox-circle-line',
    to: { name: 'attendance' },
    routeLabel: '/attendance',
    tags: ['Attendance', 'Detail Flow'],
    matchPaths: ['/attendance', '/attendance-detail', '/daily-journal'],
  },
  {
    id: 'my-attendance',
    title: 'My Attendance',
    description: 'Personal teacher attendance log, session recap, and monthly summary.',
    domain: 'edutech',
    icon: 'ri-calendar-todo-line',
    to: { name: 'my-attendance' },
    routeLabel: '/my-attendance',
    tags: ['Teacher', 'History'],
    matchPaths: ['/my-attendance'],
  },
  {
    id: 'assessments',
    title: 'Assessments',
    description: 'Student evaluations, grading records, and assessment progress tracking.',
    domain: 'edutech',
    icon: 'ri-file-list-3-line',
    to: { name: 'assessments' },
    routeLabel: '/assessments',
    tags: ['Grading', 'Scores'],
    matchPaths: ['/assessments'],
  },
  {
    id: 'schedule',
    title: 'Schedule',
    description: 'Weekly and monthly academic timetable for classes, rooms, and teachers.',
    domain: 'edutech',
    icon: 'ri-time-line',
    to: { name: 'schedule' },
    routeLabel: '/schedule',
    tags: ['Timetable', 'Calendar'],
    matchPaths: ['/schedule'],
  },
  {
    id: 'reports',
    title: 'Reports',
    description: 'Academic and operational reporting center with filterable summaries.',
    domain: 'edutech',
    icon: 'ri-bar-chart-2-line',
    to: { name: 'reports' },
    routeLabel: '/reports',
    tags: ['Reports', 'Analytics'],
    matchPaths: ['/reports'],
  },
  {
    id: 'meeting-journal-create',
    title: 'Meeting Journal Create',
    description: 'Create and preview structured student meeting journals with rich feedback.',
    domain: 'edutech',
    icon: 'ri-draft-line',
    to: { name: 'meeting-journal-create' },
    routeLabel: '/meeting-journal/create',
    tags: ['Form', 'Journal', 'Preview'],
    matchPaths: ['/meeting-journal'],
  },
  {
    id: 'event',
    title: 'Events',
    description: 'School and academy event management with dates, locations, and participant info.',
    domain: 'edutech',
    icon: 'ri-calendar-2-line',
    to: { name: 'event' },
    routeLabel: '/event',
    tags: ['Events', 'Listing'],
    matchPaths: ['/event'],
  },
  {
    id: 'marketing-templates',
    title: 'Marketing Templates',
    description: 'Visual page builder for reusable promotional templates attached to student journals.',
    domain: 'edutech',
    icon: 'ri-megaphone-line',
    to: { name: 'marketing-templates' },
    routeLabel: '/marketing/templates',
    tags: ['Builder', 'Templates'],
    matchPaths: ['/marketing/templates', '/marketing/rule-tester'],
  },
]

export const SHOWCASE_ROUTE_PREFIXES: string[] = [
  '/showcase',
  ...new Set(SHOWCASE_ITEMS.flatMap(item => item.matchPaths)),
]
