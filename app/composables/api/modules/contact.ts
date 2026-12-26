import { createQuery, fetchFromApi, fetchOptions } from '../core/client'
import type { ContactSenderResponse } from '~/types/contact-sender'

export const useContactApi = () => {
  const createContactEntry = async (
    token: string | undefined,
    formData: Record<string, string | number>,
  ) => {
    return await fetchFromApi<unknown>('contacts', {
      method: 'POST',
      retry: 0,
      body: {
        data: {
          formData,
          token,
        },
      },
      headers: {
        ...fetchOptions.headers,
      },
    })
  }

  const getContactDistributionList = async () => {
    return await fetchFromApi<ContactSenderResponse>(
      `contact-distribution-lists?${createQuery({ fields: ['Name'] })}`,
    )
  }

  return {
    createContactEntry,
    getContactDistributionList,
  }
}
