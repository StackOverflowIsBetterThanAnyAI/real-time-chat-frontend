import { SERVER_ADDRESS } from '@/constants'
import { ChatFriendType, handleSendMessageApiProps } from '@/types'
import { getErrorMessage, setItemInSessionStorage } from '@/utils'

let tempIdCounter = -1

export const handleSendMessageApi = async ({
    id,
    logout,
    message,
    setChatFriendData,
    showToast,
}: handleSendMessageApiProps) => {
    const tempId = tempIdCounter--
    const messageObject = {
        id: tempId,
        content: message,
        createdAt: new Date().toISOString(),
        direction: 'sent' as const,
    }
    const isSameChat = (
        prev: ChatFriendType | undefined
    ): prev is ChatFriendType => !!prev && prev.conversationId === id

    setChatFriendData((prev) =>
        isSameChat(prev)
            ? {
                  ...prev,
                  messages: [...prev.messages, messageObject],
                  draftedMessage: '',
              }
            : prev
    )
    try {
        const response = await fetch(
            `${SERVER_ADDRESS}/api/conversation/${id}/message`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ content: message }),
                credentials: 'include',
            }
        )

        if (!response.ok) {
            setChatFriendData((prev) =>
                isSameChat(prev)
                    ? {
                          ...prev,
                          messages: prev.messages.filter(
                              (msg) => msg.id !== tempId
                          ),
                      }
                    : prev
            )
            const errorMessage = await getErrorMessage(response)
            if (response.status === 401) {
                await logout()
                showToast({ label: 'Session expired. Logging user out.' })
            } else if (response.status >= 400 && response.status < 500) {
                showToast({
                    label: `Could not send message. ${errorMessage}`,
                })
            } else if (response.status >= 500) {
                showToast({
                    label: 'Could not send message. Please try again.',
                })
            }
            return
        }

        const savedMessage = await response.json()
        setChatFriendData((prev) => {
            if (!isSameChat(prev)) {
                return prev
            }

            const index = prev.messages.findIndex((item) => item.id === tempId)
            if (index === -1) {
                return prev
            }

            const updatedMessages = [...prev.messages]
            updatedMessages[index] = savedMessage
            const updatedChatFriendData = {
                ...prev,
                messages: updatedMessages,
            }
            setItemInSessionStorage('chatfrienddata', updatedChatFriendData)
            return updatedChatFriendData
        })
    } catch (error) {
        setChatFriendData((prev) =>
            isSameChat(prev)
                ? {
                      ...prev,
                      messages: prev.messages.filter(
                          (item) => item.id !== tempId
                      ),
                  }
                : prev
        )

        console.error(
            'An unexpected error occurred while trying to send the message',
            error
        )
        showToast({
            label: 'Could not send message. Please try again.',
        })
    }
}
