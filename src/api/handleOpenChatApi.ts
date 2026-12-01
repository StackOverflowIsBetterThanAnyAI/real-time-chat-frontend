import { getAbortSignal } from '@/api'
import { SERVER_ADDRESS } from '@/constants'
import { ConversationProps, handleOpenChatApiProps } from '@/types'
import { getErrorMessage, setItemInSessionStorage } from '@/utils'

export const handleOpenChatApi = async ({
    friend,
    logout,
    setChatFriendData,
    showToast,
}: handleOpenChatApiProps) => {
    try {
        const response = await fetch(
            `${SERVER_ADDRESS}/api/conversation/${friend}`,
            {
                method: 'GET',
                signal: getAbortSignal(),
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
            }
        )

        if (!response.ok) {
            console.log(
                'An unexpected error occurred while trying to open the chat',
                response.status,
                response.statusText
            )
            const errorMessage = await getErrorMessage(response)
            if (response.status === 401) {
                await logout()
                showToast({ label: 'Session expired. Logging user out.' })
            } else if (response.status >= 400 && response.status < 500) {
                showToast({
                    label: `Could not open chat. ${errorMessage}`,
                })
            } else if (response.status >= 500) {
                showToast({
                    label: 'Could not open chat. Please try again.',
                })
            }
            return
        }

        const data: ConversationProps & { isPartnerOnline: boolean } =
            await response.json()
        setChatFriendData((prev) => {
            const updatedChatFriendData = prev
                ? {
                      ...prev,
                      conversationId: data.conversationId,
                      messages: data.messages,
                      friend: {
                          ...prev.friend,
                          isPartnerOnline: data.isPartnerOnline,
                      },
                  }
                : prev
            setItemInSessionStorage('chatfrienddata', updatedChatFriendData)
            return updatedChatFriendData
        })
    } catch (error: unknown) {
        if (
            typeof error === 'object' &&
            error !== null &&
            'name' in error &&
            error.name === 'AbortError'
        ) {
            console.log('Request was aborted by a newer action.')
            return
        }
        console.error(
            'An unexpected error occurred while trying to open the chat',
            error
        )
        showToast({ label: 'Could not open chat.' })
    }
}
