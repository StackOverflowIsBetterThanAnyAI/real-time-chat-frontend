import { SERVER_ADDRESS } from '@/constants'
import { handleRequestApiProps } from '@/types'
import { getErrorMessage, setItemInSessionStorage } from '@/utils'

export const handleDeclineRequestApi = async ({
    id,
    logout,
    setFriendsData,
    setIsLoading,
    showToast,
}: handleRequestApiProps) => {
    setIsLoading(true)
    try {
        const response = await fetch(`${SERVER_ADDRESS}/api/friends/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
        })

        if (!response.ok) {
            console.log(
                'An unexpected error occurred while trying to update the friend status',
                response.status,
                response.statusText
            )
            const errorMessage = await getErrorMessage(response)
            if (response.status === 401) {
                await logout()
                showToast({ label: 'Session expired. Logging user out.' })
            } else if (response.status >= 400 && response.status < 500) {
                showToast({
                    label: `Could not update friend status. ${errorMessage}`,
                })
            } else if (response.status >= 500) {
                showToast({
                    label: 'Could not update friend status. Please try again.',
                })
            }
            return
        }

        showToast({
            label: 'Friend has been removed!',
        })
        setFriendsData((prev) => {
            const updatedFriends = prev?.filter((item) => item.id !== id)
            setItemInSessionStorage('friendsdata', updatedFriends)
            return updatedFriends
        })
    } catch (error) {
        console.error(
            'An unexpected error occurred while trying to update the friend status',
            error
        )
        showToast({
            label: 'Could not update friend status. Please try again.',
        })
    } finally {
        setIsLoading(false)
    }
}
