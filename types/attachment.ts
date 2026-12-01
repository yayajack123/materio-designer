interface AttachmentMetadata {
  id: string
  name: string
  mimeType: string
  size?: number
}

export type Attachment = AttachmentMetadata & (
  | { source: 'local'; file: File }
  | { source: 'remote'; url: string }
)

export interface AttachmentOptions {
  kind: 'image' | 'document' | 'mixed'
  accept: string
  multiple: boolean
  maxFiles: number
  maxFileSize: number
}

export interface AttachmentRejection {
  file: File
  message: string
}
