import { SERVER_ADDRESS } from '@/constants'
import { FriendType, handleFetchFriendsApiProps } from '@/types'
import { getErrorMessage, setItemInSessionStorage } from '@/utils'

export const handleFetchFriendsApi = async ({
    logout,
    setFriendsData,
    setIsLoading,
    showToast,
}: handleFetchFriendsApiProps) => {
    setIsLoading(true)
    try {
        const response = await fetch(`${SERVER_ADDRESS}/api/friends`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
        })

        if (!response.ok) {
            console.log(
                'An unexpected error occurred while trying to fetch your friends',
                response.status,
                response.statusText
            )
            const errorMessage = await getErrorMessage(response)
            if (response.status === 401) {
                await logout()
                showToast({ label: 'Session expired. Logging user out.' })
            } else if (response.status >= 400 && response.status < 500) {
                showToast({ label: `Could not fetch friends. ${errorMessage}` })
            } else if (response.status >= 500) {
                showToast({
                    label: 'Could not fetch friends. Please try again.',
                })
            }
            return
        }

        const data: FriendType[] = await response.json()
        setFriendsData(data)
        setItemInSessionStorage('friendsdata', data)
    } catch (error: unknown) {
        if (
            (typeof error === 'object' &&
                error !== null &&
                'name' in error &&
                error.name === 'AbortError') ||
            (error instanceof TypeError &&
                error.message.includes('NetworkError'))
        ) {
            return
        }
        console.error(
            'An unexpected error occurred while trying to fetch your friends',
            error
        )
        showToast({ label: 'Could not update status. Please try again.' })
    } finally {
        setIsLoading(false)
    }
}
