import { useEffect, useRef } from 'react'
import { handlePollMessageApi } from '@/api'
import { usePollMessageProps } from '@/types'

export const usePollMessage = ({
    chatFriendData,
    conversationId,
    logout,
    setChatFriendData,
    showToast,
}: usePollMessageProps) => {
    const chatFriendDataRef = useRef(chatFriendData)

    useEffect(() => {
        chatFriendDataRef.current = chatFriendData
    }, [chatFriendData])

    useEffect(() => {
        if (!conversationId || conversationId < 0) {
            return
        }

        let isMounted = true
        let timeoutId: NodeJS.Timeout

        const pollMessages = async () => {
            const rtt =
                (await handlePollMessageApi({
                    chatFriendData: chatFriendDataRef.current,
                    conversationId,
                    logout,
                    setChatFriendData,
                    showToast,
                })) || 0

            const interval =
                rtt < 1000 ? 2000 : rtt < 2000 ? 4000 : Math.max(8000, 2 * rtt)

            if (isMounted) {
                timeoutId = setTimeout(pollMessages, interval)
            }
        }

        timeoutId = setTimeout(pollMessages, 1500)
        return () => {
            isMounted = false
            clearTimeout(timeoutId)
        }
    }, [conversationId, logout, setChatFriendData, showToast])
}
