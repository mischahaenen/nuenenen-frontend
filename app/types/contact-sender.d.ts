export type ContactSender = {
  id: number
  documentId: string
  Name: string
}

export type ContactSenderResponse = {
  data: ContactSender[]
  meta: {
    pagination: {
      page: number
      pageSize: number
      pageCount: number
      total: number
    }
  }
}
