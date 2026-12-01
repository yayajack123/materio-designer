<script setup lang="ts">
import ChatCustomerInfoPanel from '~/components/chat/ChatCustomerInfoPanel.vue'
import ChatMessageBubble from '~/components/chat/ChatMessageBubble.vue'
import ChatSendInvoiceDialog from '~/components/chat/ChatSendInvoiceDialog.vue'
import ChatSendProductDialog from '~/components/chat/ChatSendProductDialog.vue'
import ChatTemplatesDialog from '~/components/chat/ChatTemplatesDialog.vue'
import {
  type ChatConversation,
  type ChatImageAttachment,
  type ChatInvoice,
  type ChatMessage,
  type ChatProduct,
  type ChatReplyRef,
  type ChatTemplate,
  INITIAL_CHAT_INVOICES,
  INITIAL_CHAT_PRODUCTS,
  INITIAL_CHAT_TEMPLATES,
  createInitialConversations,
  getInitials,
  getMessageSnippet,
} from '~/components/chat/chatTypes'

useHead({ title: 'Chat template' })
definePageMeta({ sidebarRoute: 'page-template-chat' })

const chats = ref<ChatConversation[]>(createInitialConversations())
const products = ref<ChatProduct[]>([...INITIAL_CHAT_PRODUCTS])
const invoices = ref<ChatInvoice[]>([...INITIAL_CHAT_INVOICES])
const templates = ref<ChatTemplate[]>([...INITIAL_CHAT_TEMPLATES])

// Main view state
const selectedId = ref<string | null>(chats.value[0]?.id ?? null)
const search = ref('')
const filter = ref<'All' | 'Unread' | 'Read'>('All')
const draft = ref('')
const replyTo = ref<ChatReplyRef | null>(null)
const pendingImages = ref<ChatImageAttachment[]>([])
const showInfoPanel = ref(false)
const mobileConversation = ref(false)
const mainMessagesRef = ref<HTMLElement | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)

// Floating chatbox state
const chatboxOpen = ref(false)
const chatboxKeyboard = ref(false)
const chatboxSelectedId = ref<string | null>(null)
const chatboxSearch = ref('')
const chatboxFilter = ref<'All' | 'Unread' | 'Read'>('All')
const chatboxDraft = ref('')
const chatboxReplyTo = ref<ChatReplyRef | null>(null)
const chatboxPendingImages = ref<ChatImageAttachment[]>([])
const chatboxMessagesRef = ref<HTMLElement | null>(null)

// Dialogs & feedback
const activeTarget = ref<'main' | 'chatbox'>('main')
const showProductDialog = ref(false)
const showInvoiceDialog = ref(false)
const showTemplatesDialog = ref(false)
const editTemplateId = ref<string | null>(null)

const deleteTarget = ref<{ chatId: string; messageId: string } | null>(null)
const showDeleteDialog = computed({
  get: () => Boolean(deleteTarget.value),
  set: (val: boolean) => { if (!val) deleteTarget.value = null },
})

const previewProduct = ref<ChatProduct | null>(null)
const previewInvoice = ref<ChatInvoice | null>(null)
const previewImage = ref<ChatImageAttachment | null>(null)

const snackbar = reactive({
  show: false,
  text: '',
  color: 'success' as 'success' | 'info' | 'warning' | 'error',
})

function notify(text: string, color: 'success' | 'info' | 'warning' | 'error' = 'success') {
  snackbar.text = text
  snackbar.color = color
  snackbar.show = true
}

function nowTime() {
  return new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date())
}

function filterList(list: ChatConversation[], query: string, status: 'All' | 'Unread' | 'Read') {
  const q = query.trim().toLowerCase()
  return list.filter(chat => {
    const matchName = !q || chat.name.toLowerCase().includes(q) || chat.preview.toLowerCase().includes(q)
    const matchStatus = status === 'All' || (status === 'Unread' ? chat.unread : !chat.unread)
    return matchName && matchStatus
  })
}

const visibleChats = computed(() => filterList(chats.value, search.value, filter.value))
const chatboxChats = computed(() => filterList(chats.value, chatboxSearch.value, chatboxFilter.value))
const current = computed(() => chats.value.find(c => c.id === selectedId.value) ?? null)
const chatboxCurrent = computed(() => chats.value.find(c => c.id === chatboxSelectedId.value) ?? null)
const unreadCount = computed(() => chats.value.filter(chat => chat.unread).length)

// Slash command template quick-picker (typing "/" or "/order")
const slashTemplates = computed(() => {
  if (!draft.value.startsWith('/')) return []
  const q = draft.value.slice(1).trim().toLowerCase()
  return templates.value.filter(t => !q || t.title.toLowerCase().includes(q) || t.text.toLowerCase().includes(q))
})

const chatboxSlashTemplates = computed(() => {
  if (!chatboxDraft.value.startsWith('/')) return []
  const q = chatboxDraft.value.slice(1).trim().toLowerCase()
  return templates.value.filter(t => !q || t.title.toLowerCase().includes(q) || t.text.toLowerCase().includes(q))
})

function scrollToBottom(target: 'main' | 'chatbox') {
  nextTick(() => {
    const el = target === 'main' ? mainMessagesRef.value : chatboxMessagesRef.value
    if (el) el.scrollTop = el.scrollHeight
  })
}

function toggleUnread(id: string) {
  const chat = chats.value.find(c => c.id === id)
  if (!chat) return
  chat.unread = !chat.unread
  notify(chat.unread ? `Marked ${chat.name} as unread` : `Marked ${chat.name} as read`, 'info')
}

function selectChat(id: string) {
  selectedId.value = id
  const chat = chats.value.find(c => c.id === id)
  if (chat) chat.unread = false
  replyTo.value = null
  pendingImages.value = []
  mobileConversation.value = true
  scrollToBottom('main')
}

function closeRoom() {
  selectedId.value = null
  showInfoPanel.value = false
  replyTo.value = null
  pendingImages.value = []
  mobileConversation.value = false
}

function selectChatbox(id: string) {
  chatboxSelectedId.value = id
  const chat = chats.value.find(c => c.id === id)
  if (chat) chat.unread = false
  chatboxReplyTo.value = null
  chatboxPendingImages.value = []
  scrollToBottom('chatbox')
}

function toggleChatbox(open: boolean, event: MouseEvent) {
  chatboxKeyboard.value = event.detail === 0
  chatboxOpen.value = open
}

function openFullFromChatbox() {
  if (chatboxSelectedId.value)
    selectChat(chatboxSelectedId.value)
  chatboxOpen.value = false
}

function pushMessage(target: 'main' | 'chatbox', partial: Partial<ChatMessage>) {
  const room = target === 'main' ? current.value : chatboxCurrent.value
  if (!room) return

  const msg: ChatMessage = {
    id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    outgoing: true,
    senderName: 'Admin 1',
    time: nowTime(),
    ...partial,
  }

  room.messages.push(msg)
  room.preview = getMessageSnippet(msg)
  room.date = msg.time
  scrollToBottom(target)
}

function sendMessage(target: 'main' | 'chatbox') {
  const isMain = target === 'main'
  const textRef = isMain ? draft : chatboxDraft
  const replyRef = isMain ? replyTo : chatboxReplyTo
  const imagesRef = isMain ? pendingImages : chatboxPendingImages

  const text = textRef.value.trim()
  if (!text && !imagesRef.value.length) return

  pushMessage(target, {
    text: text || undefined,
    reply: replyRef.value ? { ...replyRef.value } : undefined,
    images: imagesRef.value.length ? [...imagesRef.value] : undefined,
  })

  textRef.value = ''
  replyRef.value = null
  imagesRef.value = []
}

function startReply(target: 'main' | 'chatbox', message: ChatMessage) {
  const room = target === 'main' ? current.value : chatboxCurrent.value
  if (!room) return
  const refObj: ChatReplyRef = {
    senderName: message.outgoing ? (message.senderName || 'Admin 1') : room.name,
    snippet: getMessageSnippet(message),
  }
  if (target === 'main') replyTo.value = refObj
  else chatboxReplyTo.value = refObj
}

function requestDelete(chatId: string, message: ChatMessage) {
  deleteTarget.value = { chatId, messageId: message.id }
}

function confirmDeleteMessage() {
  if (!deleteTarget.value) return
  const { chatId, messageId } = deleteTarget.value
  const room = chats.value.find(c => c.id === chatId)
  const msg = room?.messages.find(m => m.id === messageId)
  if (room && msg) {
    msg.deletedBy = 'Admin A'
    msg.text = undefined
    msg.products = undefined
    msg.invoice = undefined
    msg.images = undefined
    msg.reply = undefined
    const last = room.messages[room.messages.length - 1]
    if (last?.id === msg.id)
      room.preview = 'This message is deleted by Admin A'
    notify('Message deleted', 'info')
  }
  deleteTarget.value = null
}

// Dialog triggers
function openProducts(target: 'main' | 'chatbox') {
  activeTarget.value = target
  showProductDialog.value = true
}

function openInvoices(target: 'main' | 'chatbox') {
  activeTarget.value = target
  showInvoiceDialog.value = true
}

function openTemplates(target: 'main' | 'chatbox', templateId: string | null = null) {
  activeTarget.value = target
  editTemplateId.value = templateId
  showTemplatesDialog.value = true
}

function triggerImagePicker(target: 'main' | 'chatbox') {
  activeTarget.value = target
  fileInputRef.value?.click()
}

function onFilesSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  input.value = ''
  if (!files.length) return

  const listRef = activeTarget.value === 'main' ? pendingImages : chatboxPendingImages
  const remaining = 4 - listRef.value.length
  if (remaining <= 0) {
    notify('Maximum 4 images per message', 'warning')
    return
  }

  const accepted = files.filter(f => f.type.startsWith('image/')).slice(0, remaining)
  for (const file of accepted) {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        listRef.value.push({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: reader.result,
          alt: file.name,
        })
      }
    }
    reader.readAsDataURL(file)
  }

  if (files.length > remaining)
    notify(`Only ${remaining} more image(s) added (max 4 per message).`, 'warning')
}

function removePendingImage(target: 'main' | 'chatbox', id: string) {
  if (target === 'main')
    pendingImages.value = pendingImages.value.filter(i => i.id !== id)
  else
    chatboxPendingImages.value = chatboxPendingImages.value.filter(i => i.id !== id)
}

function handleSendProducts(picked: ChatProduct[]) {
  pushMessage(activeTarget.value, { products: picked })
  notify(`${picked.length} product${picked.length > 1 ? 's' : ''} sent`)
}

function handleSendInvoice(picked: ChatInvoice) {
  pushMessage(activeTarget.value, { invoice: picked })
  notify(`Invoice ${picked.id} sent`)
}

function handleUseTemplate(tpl: ChatTemplate, target: 'main' | 'chatbox' = activeTarget.value) {
  if (target === 'main') draft.value = tpl.text
  else chatboxDraft.value = tpl.text
}

function handleSaveTemplate(payload: { id?: string; title: string; text: string }) {
  if (payload.id) {
    const existing = templates.value.find(t => t.id === payload.id)
    if (existing) {
      existing.title = payload.title
      existing.text = payload.text
      notify('Template updated')
    }
  }
  else {
    templates.value.unshift({
      id: `tpl-${Date.now()}`,
      title: payload.title,
      text: payload.text,
    })
    notify('Template added')
  }
}

function handleDeleteTemplate(id: string) {
  templates.value = templates.value.filter(t => t.id !== id)
  notify('Template removed', 'info')
}

function invoiceStatusColor(status: ChatInvoice['status']) {
  if (status === 'Finished') return 'success'
  if (status === 'Processing') return 'info'
  return 'warning'
}
</script>

<template>
  <div>
    <UiSectionHeader
      title="Chat"
      title-class="text-h4"
      description="Review and reply to customer conversations with templates, products, invoices, and media."
      class="mb-6"
    >
      <template #actions>
        <TemplatePrompt template="chat" />
      </template>
    </UiSectionHeader>

    <VCard
      variant="outlined"
      class="chat-shell"
      :class="{ 'show-conversation': mobileConversation }"
    >
      <!-- Left: Conversation list -->
      <aside
        class="chat-list"
        aria-label="Conversations"
      >
        <div class="chat-list-header">
          <VTextField
            v-model="search"
            aria-label="Search conversations"
            placeholder="Search..."
            prepend-inner-icon="ri-search-line"
            density="compact"
            hide-details
            clearable
            rounded="pill"
          />
        </div>

        <div class="chat-list-body">
          <div class="chat-bar-heading">
            <h2 class="chat-bar-title">
              Chats
            </h2>
          </div>

          <div
            class="chat-bar-filters"
            role="group"
            aria-label="Filter conversations"
          >
            <VChip
              v-for="item in (['All', 'Unread', 'Read'] as const)"
              :key="item"
              :color="filter === item ? 'primary' : undefined"
              :variant="filter === item ? 'flat' : 'tonal'"
              size="small"
              role="button"
              tabindex="0"
              class="chat-filter-chip"
              :class="{ 'is-active': filter === item }"
              :aria-pressed="filter === item"
              @click="filter = item"
              @keydown.enter.prevent="filter = item"
              @keydown.space.prevent="filter = item"
            >
              {{ item }}
            </VChip>
          </div>

          <div
            v-if="!visibleChats.length"
            class="text-center py-8 px-4 text-medium-emphasis"
          >
            <VIcon
              icon="ri-chat-off-line"
              size="28"
              class="mb-2"
              aria-hidden="true"
            />
            <div class="text-body-2">
              No conversations found.
            </div>
          </div>

          <VList
            v-else
            class="chat-bar-list pa-0 bg-transparent"
            role="listbox"
            aria-label="Conversation list"
          >
            <VListItem
              v-for="chat in visibleChats"
              :key="chat.id"
              :active="selectedId === chat.id"
              :aria-selected="selectedId === chat.id"
              role="option"
              rounded="md"
              class="chat-list-item"
              :class="{ 'is-unread': chat.unread }"
              @click="selectChat(chat.id)"
            >
              <template #prepend>
                <VAvatar
                  size="40"
                  :color="selectedId === chat.id ? 'surface' : 'primary'"
                  :variant="selectedId === chat.id ? 'flat' : 'tonal'"
                  class="chat-item-avatar"
                >
                  <VImg
                    v-if="chat.avatar"
                    :src="chat.avatar"
                    :alt="chat.name"
                    cover
                  />
                  <span
                    v-else
                    class="chat-avatar-initials"
                    :class="selectedId === chat.id ? 'text-primary' : ''"
                  >{{ getInitials(chat.name) }}</span>
                </VAvatar>
              </template>

              <div class="chat-item-text">
                <div class="chat-item-top">
                  <span class="chat-item-name text-truncate">{{ chat.name }}</span>
                  <span class="chat-item-date flex-shrink-0 tabular-nums">{{ chat.date }}</span>
                </div>
                <div class="chat-item-bottom">
                  <span class="chat-item-preview text-truncate">{{ chat.preview }}</span>
                  <span
                    v-if="chat.unread"
                    class="unread-dot"
                    aria-label="Unread"
                  />
                </div>
              </div>
            </VListItem>
          </VList>
        </div>
      </aside>

      <!-- Center: Active conversation or empty room -->
      <section
        class="conversation"
        aria-label="Conversation"
      >
        <template v-if="current">
          <header class="conversation-header">
            <IconBtn
              class="mobile-back"
              aria-label="Back to conversations"
              @click="mobileConversation = false"
            >
              <VIcon icon="ri-arrow-left-line" />
            </IconBtn>

            <VBtn
              variant="text"
              class="customer-trigger px-2 text-start"
              :aria-expanded="showInfoPanel"
              aria-label="Toggle customer information"
              @click="showInfoPanel = !showInfoPanel"
            >
              <VAvatar
                size="40"
                color="primary"
                variant="tonal"
                class="me-3"
              >
                <VImg
                  v-if="current.avatar"
                  :src="current.avatar"
                  :alt="current.name"
                  cover
                />
                <span
                  v-else
                  class="text-body-2 font-weight-medium"
                >{{ getInitials(current.name) }}</span>
              </VAvatar>
              <div class="min-w-0">
                <div class="text-body-1 font-weight-medium text-high-emphasis text-truncate">
                  {{ current.name }}
                </div>
                <div class="text-caption text-medium-emphasis">
                  {{ current.role }}
                </div>
              </div>
            </VBtn>

            <VSpacer />

            <div class="d-flex align-center ga-1">
              <IconBtn
                :color="current.unread ? 'primary' : undefined"
                :aria-label="current.unread ? 'Mark conversation as read' : 'Mark conversation as unread'"
                @click="toggleUnread(current.id)"
              >
                <VIcon :icon="current.unread ? 'ri-mail-open-line' : 'ri-mail-unread-line'" />
                <VTooltip
                  activator="parent"
                  location="bottom"
                >
                  {{ current.unread ? 'Mark as read' : 'Mark as unread' }}
                </VTooltip>
              </IconBtn>
              <IconBtn
                :color="showInfoPanel ? 'primary' : undefined"
                aria-label="Customer information"
                @click="showInfoPanel = !showInfoPanel"
              >
                <VIcon icon="ri-information-line" />
                <VTooltip
                  activator="parent"
                  location="bottom"
                >
                  Customer info
                </VTooltip>
              </IconBtn>
              <IconBtn
                aria-label="Close chat room"
                @click="closeRoom"
              >
                <VIcon icon="ri-close-line" />
                <VTooltip
                  activator="parent"
                  location="bottom"
                >
                  Close room
                </VTooltip>
              </IconBtn>
            </div>
          </header>

          <div
            ref="mainMessagesRef"
            class="messages"
            aria-label="Messages"
            aria-live="polite"
          >
            <ChatMessageBubble
              v-for="message in current.messages"
              :key="message.id"
              :message="message"
              :customer-name="current.name"
              @reply="startReply('main', $event)"
              @delete="requestDelete(current.id, $event)"
              @view-product="previewProduct = $event"
              @view-invoice="previewInvoice = $event"
              @view-image="previewImage = $event"
            />
          </div>

          <div class="composer-wrap">
            <!-- Composer contextual panels: Reply, Pending images, Slash templates -->
            <div
              v-if="replyTo || pendingImages.length || slashTemplates.length"
              class="composer-panel"
            >
              <!-- Reply preview -->
              <div
                v-if="replyTo"
                class="reply-box"
              >
                <div class="min-w-0">
                  <div class="text-body-2 font-weight-medium d-flex align-center ga-1">
                    <VIcon
                      icon="ri-reply-line"
                      size="16"
                      aria-hidden="true"
                    />
                    <span>{{ replyTo.senderName }}</span>
                  </div>
                  <div class="text-caption text-medium-emphasis text-truncate">
                    {{ replyTo.snippet }}
                  </div>
                </div>
                <IconBtn
                  size="small"
                  aria-label="Cancel reply"
                  @click="replyTo = null"
                >
                  <VIcon
                    icon="ri-close-line"
                    size="18"
                  />
                </IconBtn>
              </div>

              <!-- Pending image thumbnails -->
              <div
                v-if="pendingImages.length"
                class="pending-images px-4 py-3"
              >
                <div
                  v-for="img in pendingImages"
                  :key="img.id"
                  class="pending-thumb"
                >
                  <VImg
                    :src="img.url"
                    :alt="img.alt"
                    width="56"
                    height="56"
                    cover
                    class="rounded border"
                  />
                  <VBtn
                    icon="ri-close-line"
                    size="x-small"
                    color="error"
                    variant="flat"
                    class="pending-thumb-remove"
                    :aria-label="`Remove ${img.alt}`"
                    @click="removePendingImage('main', img.id)"
                  />
                </div>
              </div>

              <!-- Slash-command template quick picker -->
              <div
                v-if="slashTemplates.length"
                class="template-list"
              >
                <div class="text-caption text-medium-emphasis px-4 pt-2 pb-1">
                  Template chat
                </div>
                <VList
                  density="compact"
                  class="py-0"
                >
                  <VListItem
                    v-for="tpl in slashTemplates"
                    :key="tpl.id"
                    class="px-4"
                    @click="handleUseTemplate(tpl, 'main')"
                  >
                    <VListItemTitle class="text-body-2">
                      <span class="font-weight-medium">{{ tpl.title }}</span>
                      <span class="text-medium-emphasis"> · {{ tpl.text }}</span>
                    </VListItemTitle>
                    <template #append>
                      <IconBtn
                        size="x-small"
                        :aria-label="`Edit ${tpl.title} template`"
                        @click.stop="openTemplates('main', tpl.id)"
                      >
                        <VIcon
                          icon="ri-pencil-line"
                          size="16"
                        />
                      </IconBtn>
                    </template>
                  </VListItem>
                </VList>
              </div>
            </div>

            <form
              class="composer"
              @submit.prevent="sendMessage('main')"
            >
              <VTextField
                v-model="draft"
                aria-label="Message"
                placeholder="Type your message here... (or type / for templates)"
                variant="plain"
                density="compact"
                hide-details
                class="composer-input"
                @keydown.enter.prevent="sendMessage('main')"
              />
              <div class="d-flex align-center ga-1 flex-shrink-0">
                <IconBtn
                  size="small"
                  aria-label="Send invoice"
                  @click="openInvoices('main')"
                >
                  <VIcon
                    icon="ri-file-list-line"
                    size="20"
                  />
                  <VTooltip
                    activator="parent"
                    location="top"
                  >
                    Send invoice
                  </VTooltip>
                </IconBtn>
                <IconBtn
                  size="small"
                  aria-label="Message templates"
                  @click="openTemplates('main')"
                >
                  <VIcon
                    icon="ri-chat-1-line"
                    size="20"
                  />
                  <VTooltip
                    activator="parent"
                    location="top"
                  >
                    Templates
                  </VTooltip>
                </IconBtn>
                <IconBtn
                  size="small"
                  aria-label="Attach image"
                  @click="triggerImagePicker('main')"
                >
                  <VIcon
                    icon="ri-image-edit-line"
                    size="20"
                  />
                  <VTooltip
                    activator="parent"
                    location="top"
                  >
                    Attach image
                  </VTooltip>
                </IconBtn>
                <IconBtn
                  size="small"
                  aria-label="Send products"
                  @click="openProducts('main')"
                >
                  <VIcon
                    icon="ri-shopping-bag-3-line"
                    size="20"
                  />
                  <VTooltip
                    activator="parent"
                    location="top"
                  >
                    Send products
                  </VTooltip>
                </IconBtn>
                <VBtn
                  type="submit"
                  color="primary"
                  variant="flat"
                  :disabled="!draft.trim() && !pendingImages.length"
                  append-icon="ri-send-plane-line"
                  class="ms-1"
                >
                  Send
                </VBtn>
              </div>
            </form>

            <div class="text-caption text-medium-emphasis mt-2">
              Demo only. Messages, templates, and attachments stay in this page session.
            </div>
          </div>
        </template>

        <!-- Unselected Chat Room Empty State -->
        <div
          v-else
          class="chat-empty-room"
        >
          <VAvatar
            color="primary"
            variant="tonal"
            size="96"
          >
            <VIcon
              icon="ri-question-answer-line"
              size="40"
              aria-hidden="true"
            />
          </VAvatar>
          <p class="text-body-1 text-medium-emphasis mt-4 mb-0">
            Select one user to display detail chat room
          </p>
        </div>
      </section>

      <!-- Right: Customer Info Side Panel -->
      <ChatCustomerInfoPanel
        v-if="current && showInfoPanel"
        :customer="current"
        @close="showInfoPanel = false"
      />
    </VCard>

    <!-- Hidden file input for local image attachment -->
    <input
      ref="fileInputRef"
      type="file"
      accept="image/*"
      multiple
      class="d-none"
      aria-label="Upload image attachment"
      @change="onFilesSelected"
    >

    <!-- Floating Customer Chatbox -->
    <div
      class="floating-chat"
      :class="{ 'chatbox-keyboard': chatboxKeyboard }"
    >
      <VBtn
        v-if="!chatboxOpen"
        color="surface"
        class="chat-launcher"
        @click="toggleChatbox(true, $event)"
      >
        <VIcon
          icon="ri-question-answer-line"
          color="primary"
          class="me-2"
        />
        <span class="text-primary">Customer Chat</span>
        <VChip
          v-if="unreadCount"
          color="primary"
          size="small"
          class="ms-2 tabular-nums"
        >
          {{ unreadCount }}
        </VChip>
      </VBtn>

      <Transition name="chatbox-motion">
        <VCard
          v-if="chatboxOpen"
          class="chatbox"
          variant="outlined"
          aria-label="Customer Chat"
        >
          <header class="chatbox-header">
            <h2 class="text-h6 text-primary">
              Customer Chat
            </h2>
            <VChip
              v-if="unreadCount"
              color="primary"
              variant="tonal"
              size="x-small"
              class="ms-2 tabular-nums"
            >
              {{ unreadCount }} unread
            </VChip>
            <VSpacer />
            <IconBtn
              size="small"
              aria-label="Open full chat"
              @click="openFullFromChatbox"
            >
              <VIcon icon="ri-external-link-line" />
            </IconBtn>
            <IconBtn
              size="small"
              aria-label="Minimize customer chat"
              @click="toggleChatbox(false, $event)"
            >
              <VIcon icon="ri-arrow-down-s-line" />
            </IconBtn>
          </header>

          <div
            class="chatbox-body"
            :class="{ 'chatbox-has-selection': chatboxCurrent }"
          >
            <aside
              class="chatbox-list"
              aria-label="Customer conversations"
            >
              <div class="chatbox-filters">
                <VTextField
                  v-model="chatboxSearch"
                  aria-label="Search customer conversations"
                  placeholder="Search..."
                  prepend-inner-icon="ri-search-line"
                  density="compact"
                  hide-details
                  rounded="pill"
                />
                <VSelect
                  v-model="chatboxFilter"
                  :items="['All', 'Unread', 'Read']"
                  aria-label="Filter customer conversations"
                  density="compact"
                  hide-details
                  class="chatbox-filter"
                />
              </div>

              <div class="chatbox-items">
                <div
                  v-if="!chatboxChats.length"
                  class="text-body-2 text-medium-emphasis pa-2"
                >
                  No conversations found.
                </div>
                <VList
                  v-else
                  class="chat-bar-list pa-0 bg-transparent"
                  role="listbox"
                  aria-label="Customer conversation list"
                >
                  <VListItem
                    v-for="chat in chatboxChats"
                    :key="chat.id"
                    :active="chatboxSelectedId === chat.id"
                    :aria-selected="chatboxSelectedId === chat.id"
                    role="option"
                    rounded="md"
                    class="chat-list-item chat-list-item--compact"
                    :class="{ 'is-unread': chat.unread }"
                    @click="selectChatbox(chat.id)"
                  >
                    <template #prepend>
                      <VAvatar
                        size="36"
                        :color="chatboxSelectedId === chat.id ? 'surface' : 'primary'"
                        :variant="chatboxSelectedId === chat.id ? 'flat' : 'tonal'"
                        class="chat-item-avatar"
                      >
                        <VImg
                          v-if="chat.avatar"
                          :src="chat.avatar"
                          :alt="chat.name"
                          cover
                        />
                        <span
                          v-else
                          class="chat-avatar-initials"
                          :class="chatboxSelectedId === chat.id ? 'text-primary' : ''"
                        >{{ getInitials(chat.name) }}</span>
                      </VAvatar>
                    </template>
                    <div class="chat-item-text">
                      <div class="chat-item-top">
                        <span class="chat-item-name text-truncate">{{ chat.name }}</span>
                      </div>
                      <div class="chat-item-bottom">
                        <span class="chat-item-preview text-truncate">{{ chat.preview }}</span>
                        <span
                          v-if="chat.unread"
                          class="unread-dot"
                          aria-label="Unread"
                        />
                      </div>
                    </div>
                  </VListItem>
                </VList>
              </div>
            </aside>

            <section
              v-if="chatboxCurrent"
              class="chatbox-conversation"
              aria-label="Customer conversation"
            >
              <header class="chatbox-conversation-header">
                <IconBtn
                  class="chatbox-back"
                  size="small"
                  aria-label="Back to customer conversations"
                  @click="chatboxSelectedId = null"
                >
                  <VIcon icon="ri-arrow-left-line" />
                </IconBtn>
                <div class="min-w-0">
                  <div class="text-body-1 font-weight-medium text-truncate">
                    {{ chatboxCurrent.name }}
                  </div>
                  <div class="text-caption text-medium-emphasis">
                    {{ chatboxCurrent.role }}
                  </div>
                </div>
                <VSpacer />
                <IconBtn
                  size="small"
                  :color="chatboxCurrent.unread ? 'primary' : undefined"
                  :aria-label="chatboxCurrent.unread ? 'Mark conversation as read' : 'Mark conversation as unread'"
                  @click="toggleUnread(chatboxCurrent.id)"
                >
                  <VIcon :icon="chatboxCurrent.unread ? 'ri-mail-open-line' : 'ri-mail-unread-line'" />
                  <VTooltip
                    activator="parent"
                    location="bottom"
                  >
                    {{ chatboxCurrent.unread ? 'Mark as read' : 'Mark as unread' }}
                  </VTooltip>
                </IconBtn>
              </header>

              <div
                ref="chatboxMessagesRef"
                class="messages"
                aria-live="polite"
              >
                <ChatMessageBubble
                  v-for="message in chatboxCurrent.messages"
                  :key="message.id"
                  :message="message"
                  :customer-name="chatboxCurrent.name"
                  compact
                  @reply="startReply('chatbox', $event)"
                  @delete="requestDelete(chatboxCurrent.id, $event)"
                  @view-product="previewProduct = $event"
                  @view-invoice="previewInvoice = $event"
                  @view-image="previewImage = $event"
                />
              </div>

              <div class="chatbox-compose">
                <div
                  v-if="chatboxReplyTo || chatboxPendingImages.length || chatboxSlashTemplates.length"
                  class="composer-panel"
                >
                  <div
                    v-if="chatboxReplyTo"
                    class="reply-box"
                  >
                    <div class="min-w-0">
                      <div class="text-caption font-weight-medium d-flex align-center ga-1">
                        <VIcon
                          icon="ri-reply-line"
                          size="14"
                          aria-hidden="true"
                        />
                        <span>{{ chatboxReplyTo.senderName }}</span>
                      </div>
                      <div class="text-caption text-medium-emphasis text-truncate">
                        {{ chatboxReplyTo.snippet }}
                      </div>
                    </div>
                    <IconBtn
                      size="x-small"
                      aria-label="Cancel reply"
                      @click="chatboxReplyTo = null"
                    >
                      <VIcon
                        icon="ri-close-line"
                        size="16"
                      />
                    </IconBtn>
                  </div>

                  <div
                    v-if="chatboxPendingImages.length"
                    class="pending-images px-3 py-2"
                  >
                    <div
                      v-for="img in chatboxPendingImages"
                      :key="img.id"
                      class="pending-thumb"
                    >
                      <VImg
                        :src="img.url"
                        :alt="img.alt"
                        width="44"
                        height="44"
                        cover
                        class="rounded border"
                      />
                      <VBtn
                        icon="ri-close-line"
                        size="x-small"
                        color="error"
                        variant="flat"
                        class="pending-thumb-remove"
                        :aria-label="`Remove ${img.alt}`"
                        @click="removePendingImage('chatbox', img.id)"
                      />
                    </div>
                  </div>

                  <div
                    v-if="chatboxSlashTemplates.length"
                    class="template-list"
                  >
                    <VList
                      density="compact"
                      class="py-0"
                    >
                      <VListItem
                        v-for="tpl in chatboxSlashTemplates"
                        :key="tpl.id"
                        class="px-3"
                        @click="handleUseTemplate(tpl, 'chatbox')"
                      >
                        <VListItemTitle class="text-caption">
                          <span class="font-weight-medium">{{ tpl.title }}</span> · {{ tpl.text }}
                        </VListItemTitle>
                      </VListItem>
                    </VList>
                  </div>
                </div>

                <form
                  class="composer"
                  @submit.prevent="sendMessage('chatbox')"
                >
                  <VTextField
                    v-model="chatboxDraft"
                    aria-label="Customer message"
                    placeholder="Your message"
                    variant="plain"
                    density="compact"
                    hide-details
                    class="composer-input"
                    @keydown.enter.prevent="sendMessage('chatbox')"
                  />
                  <IconBtn
                    size="x-small"
                    aria-label="Send invoice"
                    @click="openInvoices('chatbox')"
                  >
                    <VIcon
                      icon="ri-file-list-line"
                      size="18"
                    />
                  </IconBtn>
                  <IconBtn
                    size="x-small"
                    aria-label="Message templates"
                    @click="openTemplates('chatbox')"
                  >
                    <VIcon
                      icon="ri-chat-1-line"
                      size="18"
                    />
                  </IconBtn>
                  <IconBtn
                    size="x-small"
                    aria-label="Attach image"
                    @click="triggerImagePicker('chatbox')"
                  >
                    <VIcon
                      icon="ri-image-edit-line"
                      size="18"
                    />
                  </IconBtn>
                  <IconBtn
                    size="x-small"
                    aria-label="Send products"
                    @click="openProducts('chatbox')"
                  >
                    <VIcon
                      icon="ri-shopping-bag-3-line"
                      size="18"
                    />
                  </IconBtn>
                  <VBtn
                    type="submit"
                    color="primary"
                    icon="ri-send-plane-line"
                    size="small"
                    aria-label="Send message"
                    :disabled="!chatboxDraft.trim() && !chatboxPendingImages.length"
                  />
                </form>
              </div>
            </section>

            <div
              v-else
              class="chatbox-empty"
            >
              <VAvatar
                color="primary"
                variant="tonal"
                size="96"
              >
                <VIcon
                  icon="ri-question-answer-line"
                  size="40"
                  aria-hidden="true"
                />
              </VAvatar>
              <p class="text-body-1 text-medium-emphasis mt-4">
                Select one user to display detail chat room
              </p>
            </div>
          </div>
        </VCard>
      </Transition>
    </div>

    <!-- Modals -->
    <ChatSendProductDialog
      v-model="showProductDialog"
      :products="products"
      @send="handleSendProducts"
    />

    <ChatSendInvoiceDialog
      v-model="showInvoiceDialog"
      :invoices="invoices"
      @send="handleSendInvoice"
    />

    <ChatTemplatesDialog
      v-model="showTemplatesDialog"
      :templates="templates"
      :initial-edit-id="editTemplateId"
      @use="handleUseTemplate($event)"
      @save="handleSaveTemplate"
      @delete="handleDeleteTemplate"
    />

    <!-- Delete message confirmation dialog -->
    <VDialog
      v-model="showDeleteDialog"
      max-width="420"
    >
      <VCard>
        <VCardTitle class="text-h6 px-6 pt-5 pb-2">
          Delete message?
        </VCardTitle>
        <VCardText class="px-6 text-body-2 text-medium-emphasis">
          This message will be replaced with "This message is deleted by Admin A" in this conversation.
        </VCardText>
        <VCardActions class="px-6 pb-5 justify-end ga-2">
          <VBtn
            variant="outlined"
            color="secondary"
            @click="deleteTarget = null"
          >
            Cancel
          </VBtn>
          <VBtn
            color="error"
            variant="flat"
            @click="confirmDeleteMessage"
          >
            Delete Message
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Product detail preview dialog -->
    <VDialog
      :model-value="Boolean(previewProduct)"
      max-width="440"
      @update:model-value="!$event && (previewProduct = null)"
    >
      <VCard v-if="previewProduct">
        <VCardTitle class="d-flex align-center justify-space-between px-6 py-4">
          <span class="text-h6">Product Details</span>
          <IconBtn
            aria-label="Close product details"
            @click="previewProduct = null"
          >
            <VIcon icon="ri-close-line" />
          </IconBtn>
        </VCardTitle>
        <VDivider />
        <VCardText class="px-6 py-5">
          <div class="d-flex ga-4 align-start">
            <VImg
              :src="previewProduct.image"
              :alt="previewProduct.name"
              width="88"
              height="88"
              cover
              class="rounded flex-grow-0 flex-shrink-0"
            />
            <div class="min-w-0 flex-grow-1">
              <VChip
                size="x-small"
                color="primary"
                variant="tonal"
                class="mb-2"
              >
                {{ previewProduct.category }}
              </VChip>
              <div class="text-subtitle-1 font-weight-medium">
                {{ previewProduct.name }}
              </div>
              <div class="text-caption text-medium-emphasis tabular-nums mt-1">
                SKU: {{ previewProduct.sku }} · {{ previewProduct.variant }}
              </div>
              <div class="text-h6 text-primary tabular-nums mt-2">
                {{ previewProduct.price }}
              </div>
              <div class="text-caption text-medium-emphasis tabular-nums mt-1">
                Stock on hand: {{ previewProduct.stock }}
              </div>
            </div>
          </div>
        </VCardText>
        <VDivider />
        <VCardActions class="px-6 py-3 justify-end">
          <VBtn
            variant="outlined"
            color="secondary"
            @click="previewProduct = null"
          >
            Close
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Invoice detail preview dialog -->
    <VDialog
      :model-value="Boolean(previewInvoice)"
      max-width="460"
      @update:model-value="!$event && (previewInvoice = null)"
    >
      <VCard v-if="previewInvoice">
        <VCardTitle class="d-flex align-center justify-space-between px-6 py-4">
          <span class="text-h6">Invoice Details</span>
          <IconBtn
            aria-label="Close invoice details"
            @click="previewInvoice = null"
          >
            <VIcon icon="ri-close-line" />
          </IconBtn>
        </VCardTitle>
        <VDivider />
        <VCardText class="px-6 py-5 d-flex flex-column ga-3">
          <div class="d-flex align-center justify-space-between">
            <span class="text-subtitle-1 font-weight-medium tabular-nums">{{ previewInvoice.id }}</span>
            <VChip
              :color="invoiceStatusColor(previewInvoice.status)"
              variant="tonal"
              size="small"
            >
              {{ previewInvoice.status }}
            </VChip>
          </div>
          <div class="text-caption text-medium-emphasis">
            Order date: {{ previewInvoice.date }}
          </div>
          <VDivider />
          <div>
            <div class="text-caption text-medium-emphasis mb-1">
              Items ({{ previewInvoice.itemCount }})
            </div>
            <div class="text-body-2">
              {{ previewInvoice.itemsSummary }}
            </div>
          </div>
          <div class="d-flex align-center justify-space-between pt-2">
            <span class="text-body-2 text-medium-emphasis">Total Order</span>
            <span class="text-h6 text-primary tabular-nums">{{ previewInvoice.total }}</span>
          </div>
        </VCardText>
        <VDivider />
        <VCardActions class="px-6 py-3 justify-end">
          <VBtn
            variant="outlined"
            color="secondary"
            @click="previewInvoice = null"
          >
            Close
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Image lightbox preview dialog -->
    <VDialog
      :model-value="Boolean(previewImage)"
      max-width="640"
      @update:model-value="!$event && (previewImage = null)"
    >
      <VCard v-if="previewImage">
        <VCardTitle class="d-flex align-center justify-space-between px-6 py-3">
          <span class="text-subtitle-1 text-truncate">{{ previewImage.alt }}</span>
          <IconBtn
            aria-label="Close image preview"
            @click="previewImage = null"
          >
            <VIcon icon="ri-close-line" />
          </IconBtn>
        </VCardTitle>
        <VDivider />
        <VCardText class="pa-4 d-flex justify-center">
          <VImg
            :src="previewImage.url"
            :alt="previewImage.alt"
            max-height="480"
            contain
            class="rounded"
          />
        </VCardText>
      </VCard>
    </VDialog>

    <!-- Feedback snackbar -->
    <VSnackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="2800"
      location="bottom end"
    >
      {{ snackbar.text }}
    </VSnackbar>
  </div>
</template>

<style scoped>
.chat-shell {
  position: relative;
  display: flex;
  height: min(856px, calc(100vh - 190px));
  min-height: 580px;
  overflow: hidden;
}

.chat-list {
  width: 370px;
  flex: 0 0 370px;
  display: flex;
  flex-direction: column;
  background: rgb(var(--v-theme-surface));
  border-inline-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.chat-list-header,
.conversation-header {
  min-height: 76px;
  padding: 16px 20px;
  border-block-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.chat-list-body {
  padding: 8px 12px;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.chat-bar-heading {
  padding: 8px 12px 4px;
}

.chat-bar-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 500;
  line-height: 1.55;
  letter-spacing: -0.02em;
  color: rgb(var(--v-theme-primary));
}

.chat-bar-filters {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px 12px;
}

.chat-filter-chip {
  height: 24px !important;
  padding-inline: 12px !important;
  font-size: 0.8125rem !important;
  font-weight: 500 !important;
  line-height: 1.25rem !important;
  border-radius: 999px !important;
  background: rgba(var(--v-theme-on-surface), 0.08);
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
}

.chat-filter-chip.is-active {
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}

.chat-bar-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.chat-list-item {
  min-height: 64px !important;
  padding: 8px !important;
  border-radius: 6px !important;
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
  transition: background-color 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

.chat-list-item :deep(.v-list-item__prepend) {
  display: flex;
  align-items: center;
}

.chat-list-item :deep(.v-list-item__spacer) {
  width: 8px !important;
}

.chat-list-item :deep(.v-list-item__content) {
  min-width: 0;
  overflow: visible;
}

@media (hover: hover) and (pointer: fine) {
  .chat-list-item:not(.v-list-item--active):hover {
    background: rgba(var(--v-theme-on-surface), 0.04);
  }
}

.chat-list-item:focus-visible,
.chat-filter-chip:focus-visible,
.customer-trigger:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.chat-list-item :deep(.v-list-item__overlay) {
  opacity: 0;
}

.chat-item-avatar {
  flex-shrink: 0;
}

.chat-avatar-initials {
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1;
}

.chat-item-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  width: 100%;
}

.chat-item-top,
.chat-item-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.chat-item-name {
  font-size: 0.9375rem;
  font-weight: 500;
  line-height: 22px;
  letter-spacing: -0.02em;
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
}

.chat-item-date,
.chat-item-preview {
  font-size: 0.8125rem;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: -0.02em;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

.chat-list-item.v-list-item--active {
  background: rgb(var(--v-theme-primary)) !important;
  color: rgb(var(--v-theme-on-primary)) !important;
}

.chat-list-item.v-list-item--active .chat-item-name,
.chat-list-item.v-list-item--active .chat-item-date,
.chat-list-item.v-list-item--active .chat-item-preview,
.chat-list-item.v-list-item--active :deep(.v-list-item-title),
.chat-list-item.v-list-item--active :deep(.v-list-item-subtitle) {
  color: rgb(var(--v-theme-on-primary)) !important;
  opacity: 1;
}

.chat-list-item.is-unread .chat-item-name {
  font-weight: 600;
}

.chat-list-item.is-unread:not(.v-list-item--active) .chat-item-preview {
  color: rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity));
  font-weight: 500;
}

.chat-list-item--compact {
  min-height: 56px !important;
}

.unread-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgb(var(--v-theme-primary));
  flex: none;
}

.chat-list-item.v-list-item--active .unread-dot {
  background: rgb(var(--v-theme-on-primary));
}

.conversation {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  background: rgb(var(--v-theme-chat-bg));
}

.conversation-header {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgb(var(--v-theme-surface));
  flex-shrink: 0;
}

.customer-trigger {
  height: auto !important;
  text-transform: none;
  letter-spacing: normal;
}

.chat-empty-room {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px;
}

.messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.composer-wrap {
  flex-shrink: 0;
  padding: 8px 20px 16px;
}

.composer-panel,
.composer {
  background: rgb(var(--v-theme-surface));
  box-shadow: 0 2px 6px rgba(var(--v-shadow-key-umbra-color), 0.12);
}

.composer-panel {
  border-radius: 8px 8px 0 0;
  border-block-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  overflow: hidden;
}

.reply-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 16px;
  border-block-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.pending-images {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  border-block-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.pending-thumb {
  position: relative;
}

.pending-thumb-remove {
  position: absolute;
  inset-block-start: -6px;
  inset-inline-end: -6px;
  width: 20px !important;
  height: 20px !important;
}

.template-list {
  max-height: 168px;
  overflow-y: auto;
}

.composer {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px 6px 16px;
  border-radius: 6px;
}

.composer-input :deep(.v-field__input) {
  min-height: 36px;
  padding-block: 6px;
  align-items: center;
}

.mobile-back {
  display: none;
}

/* Floating chatbox */
.floating-chat {
  position: fixed;
  z-index: 900;
  inset-inline-end: 24px;
  inset-block-end: 0;
}

.chat-launcher {
  height: 52px !important;
  border-radius: 6px 6px 0 0 !important;
  box-shadow: 0 -4px 12px rgba(var(--v-shadow-key-umbra-color), 0.14) !important;
}

.chatbox {
  width: min(720px, calc(100vw - 32px));
  height: min(624px, calc(100dvh - 24px));
  display: flex;
  flex-direction: column;
  border-radius: 12px 12px 0 0;
  box-shadow: 0 -4px 16px rgba(var(--v-shadow-key-umbra-color), 0.14);
}

.chatbox-motion-enter-active,
.chatbox-motion-leave-active {
  transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1), opacity 200ms cubic-bezier(0.23, 1, 0.32, 1);
  transform-origin: bottom right;
}

.chatbox-motion-enter-from,
.chatbox-motion-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.98);
}

.chatbox-motion-leave-active {
  position: absolute;
  inset-inline-end: 0;
  inset-block-end: 0;
  pointer-events: none;
}

.chatbox-keyboard .chatbox-motion-enter-active,
.chatbox-keyboard .chatbox-motion-leave-active {
  transition: none;
}

@media (prefers-reduced-motion: reduce) {
  .chatbox-motion-enter-active,
  .chatbox-motion-leave-active {
    transition: opacity 200ms cubic-bezier(0.23, 1, 0.32, 1);
  }

  .chatbox-motion-enter-from,
  .chatbox-motion-leave-to {
    transform: none;
  }
}

.chatbox-header {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 8px 6px 16px;
  background: rgb(var(--v-theme-surface));
  border-block-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.chatbox-body {
  display: flex;
  flex: 1;
  min-height: 0;
  background: rgb(var(--v-theme-chat-bg));
}

.chatbox-list {
  width: 248px;
  flex: 0 0 248px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: rgb(var(--v-theme-surface));
  border-inline-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.chatbox-filters {
  display: flex;
  gap: 8px;
  padding: 12px;
  border-block-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.chatbox-filters :deep(.v-text-field) {
  min-width: 0;
}

.chatbox-filter {
  max-width: 88px;
}

.chatbox-items {
  overflow-y: auto;
  padding: 8px;
}

.chatbox-empty {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  text-align: center;
  padding: 16px;
}

.chatbox-conversation {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.chatbox-conversation-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgb(var(--v-theme-surface));
  border-block-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.chatbox-compose {
  padding: 12px;
}

.chatbox-back {
  display: none;
}

@media (max-width: 600px) {
  .floating-chat {
    inset-inline-end: 8px;
  }

  .chatbox-list {
    width: 100%;
    flex-basis: 100%;
  }

  .chatbox-empty {
    display: none;
  }

  .chatbox-has-selection .chatbox-list {
    display: none;
  }

  .chatbox-back {
    display: inline-flex;
  }
}

@media (max-width: 767px) {
  .chat-shell {
    height: calc(100vh - 220px);
    min-height: 500px;
  }

  .chat-list {
    width: 100%;
    flex-basis: 100%;
    border: 0;
  }

  .conversation {
    display: none;
  }

  .show-conversation .chat-list {
    display: none;
  }

  .show-conversation .conversation {
    display: flex;
  }

  .mobile-back {
    display: inline-flex;
  }

  .composer-wrap {
    padding-inline: 12px;
  }
}
</style>
