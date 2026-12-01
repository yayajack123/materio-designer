<script setup lang="ts">
import type { ChatTemplate } from './chatTypes'

const props = defineProps<{
  modelValue: boolean
  templates: ChatTemplate[]
  initialEditId?: string | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'use', template: ChatTemplate): void
  (e: 'save', payload: { id?: string; title: string; text: string }): void
  (e: 'delete', id: string): void
}>()

const mode = ref<'list' | 'edit'>('list')
const editingId = ref<string | null>(null)
const shortcut = ref('')
const description = ref('')
const submitted = ref(false)
const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)

const shortcutRules = [
  (v: string) => Boolean(v?.trim()) || 'Shortcut is required',
  (v: string) => v.trim().length <= 32 || 'Maximum 32 characters',
]

const descriptionRules = [
  (v: string) => Boolean(v?.trim()) || 'Description is required',
  (v: string) => v.trim().length <= 1000 || 'Maximum 1000 characters',
]

function openCreate() {
  editingId.value = null
  shortcut.value = ''
  description.value = ''
  submitted.value = false
  mode.value = 'edit'
}

function openEdit(tpl: ChatTemplate) {
  editingId.value = tpl.id
  shortcut.value = tpl.title
  description.value = tpl.text
  submitted.value = false
  mode.value = 'edit'
}

function backToList() {
  mode.value = 'list'
  editingId.value = null
  submitted.value = false
}

function close() {
  emit('update:modelValue', false)
}

async function submitForm() {
  submitted.value = true
  const result = await formRef.value?.validate()
  if (!result?.valid) return
  emit('save', {
    id: editingId.value ?? undefined,
    title: shortcut.value.trim(),
    text: description.value.trim(),
  })
  backToList()
}

watch(() => props.modelValue, open => {
  if (open) {
    if (props.initialEditId) {
      const target = props.templates.find(t => t.id === props.initialEditId)
      if (target) {
        openEdit(target)
        return
      }
    }
    backToList()
  }
})
</script>

<template>
  <VDialog
    :model-value="modelValue"
    max-width="480"
    scrollable
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VCard>
      <!-- Header -->
      <VCardTitle class="d-flex align-center justify-space-between px-6 py-4">
        <div class="d-flex align-center ga-2">
          <IconBtn
            v-if="mode === 'edit'"
            aria-label="Back to list templates"
            @click="backToList"
          >
            <VIcon icon="ri-arrow-left-line" />
          </IconBtn>
          <span class="text-h6">
            {{ mode === 'list' ? 'List Templates' : (editingId ? 'Edit template' : 'Add template') }}
          </span>
        </div>
        <IconBtn
          aria-label="Close templates dialog"
          @click="close"
        >
          <VIcon icon="ri-close-line" />
        </IconBtn>
      </VCardTitle>

      <VDivider />

      <!-- List Mode -->
      <template v-if="mode === 'list'">
        <VCardText class="pa-0">
          <div
            v-if="!templates.length"
            class="text-center pa-8 text-medium-emphasis"
          >
            <VIcon
              icon="ri-chat-1-line"
              size="32"
              class="mb-2"
              aria-hidden="true"
            />
            <div class="text-body-2 mb-3">
              No templates saved yet.
            </div>
            <VBtn
              color="primary"
              size="small"
              prepend-icon="ri-add-line"
              @click="openCreate"
            >
              Add Template
            </VBtn>
          </div>

          <VList
            v-else
            lines="two"
            class="py-0"
          >
            <template
              v-for="(tpl, idx) in templates"
              :key="tpl.id"
            >
              <VListItem class="px-6 py-3">
                <VListItemTitle class="text-body-2 font-weight-medium">
                  /{{ tpl.title.toLowerCase() }}
                  <span class="text-medium-emphasis font-weight-regular ms-1">· {{ tpl.title }}</span>
                </VListItemTitle>
                <VListItemSubtitle class="text-body-2 mt-1">
                  {{ tpl.text }}
                </VListItemSubtitle>

                <template #append>
                  <div class="d-flex align-center ga-1 ms-3">
                    <IconBtn
                      size="small"
                      :aria-label="`Edit ${tpl.title} template`"
                      @click="openEdit(tpl)"
                    >
                      <VIcon
                        icon="ri-pencil-line"
                        size="18"
                      />
                    </IconBtn>
                    <IconBtn
                      size="small"
                      color="error"
                      :aria-label="`Delete ${tpl.title} template`"
                      @click="emit('delete', tpl.id)"
                    >
                      <VIcon
                        icon="ri-delete-bin-line"
                        size="18"
                      />
                    </IconBtn>
                    <VDivider
                      vertical
                      class="mx-1"
                    />
                    <VBtn
                      size="small"
                      variant="tonal"
                      color="primary"
                      @click="emit('use', tpl); close()"
                    >
                      Use
                    </VBtn>
                  </div>
                </template>
              </VListItem>
              <VDivider v-if="idx < templates.length - 1" />
            </template>
          </VList>
        </VCardText>

        <VDivider />

        <VCardActions class="px-6 py-4 justify-space-between">
          <VBtn
            variant="tonal"
            color="primary"
            prepend-icon="ri-add-line"
            @click="openCreate"
          >
            Add Template
          </VBtn>
          <VBtn
            variant="outlined"
            color="secondary"
            @click="close"
          >
            Close
          </VBtn>
        </VCardActions>
      </template>

      <!-- Edit / Create Mode -->
      <template v-else>
        <VForm
          ref="formRef"
          :validate-on="submitted ? 'input' : 'submit'"
          @submit.prevent="submitForm"
        >
          <VCardText class="px-6 py-5 d-flex flex-column ga-5">
            <VTextField
              v-model="shortcut"
              label="Shortcut"
              placeholder="e.g. Order"
              :rules="shortcutRules"
              hint="Type /shortcut in composer for quick insert"
              persistent-hint
            />
            <VTextarea
              v-model="description"
              label="Description"
              placeholder="Write reusable reply message..."
              rows="4"
              counter="1000"
              maxlength="1000"
              :rules="descriptionRules"
            />
          </VCardText>

          <VDivider />

          <VCardActions class="px-6 py-4 justify-end ga-2">
            <VBtn
              variant="outlined"
              color="secondary"
              @click="backToList"
            >
              Close
            </VBtn>
            <VBtn
              type="submit"
              color="primary"
              variant="flat"
            >
              Save Changes
            </VBtn>
          </VCardActions>
        </VForm>
      </template>
    </VCard>
  </VDialog>
</template>
