import { SERVER_ADDRESS } from '@/constants'
import { FriendType, handleAddFriendApiProps } from '@/types'
import { getErrorMessage, setItemInSessionStorage } from '@/utils'

export const handleAddFriendApi = async ({
    logout,
    setError,
    setFriendsData,
    setIsLoading,
    setUserToBeAdded,
    showToast,
    userToBeAdded,
}: handleAddFriendApiProps) => {
    setError('')
    setIsLoading(true)
    try {
        const response = await fetch(`${SERVER_ADDRESS}/api/friends/request`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ userName: userToBeAdded }),
            credentials: 'include',
        })

        if (!response.ok) {
            console.log(
                'An unexpected error occurred while trying to add the user as friend',
                response.status,
                response.statusText
            )
            const errorMessage = await getErrorMessage(response)
            if (response.status === 401) {
                await logout()
                showToast({ label: 'Session expired. Logging user out.' })
            } else if (response.status >= 400 && response.status < 500) {
                setError(`Could not send friend request. ${errorMessage}`)
            } else if (response.status >= 500) {
                setError('Could not send friend request. Please try again.')
            }
            return
        }

        const data: FriendType = await response.json()
        showToast({
            label: 'Friend request sent successfully!',
        })
        setFriendsData((prev) => {
            const updatedFriends = prev ? [...prev, data] : [data]
            setItemInSessionStorage('friendsdata', updatedFriends)
            return updatedFriends
        })
        setUserToBeAdded('')
        setError('')
    } catch (error) {
        console.error(
            'An unexpected error occurred while trying to add the user as friend',
            error
        )
        setError('Could not send friend request. Please try again.')
    } finally {
        setIsLoading(false)
    }
}
