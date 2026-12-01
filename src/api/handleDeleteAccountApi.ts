import { SERVER_ADDRESS } from '@/constants'
import { handleDeleteAccountApiProps } from '@/types'
import { getErrorMessage, resetStorage, setItemInStorage } from '@/utils'

export const handleDeleteAccountApi = async ({
    logout,
    setChatFriendData,
    setFriendsData,
    setIsLoading,
    setIsLoggedIn,
    setIsSettingsExpanded,
    setUserData,
    showToast,
}: handleDeleteAccountApiProps) => {
    setIsLoading(true)
    try {
        const response = await fetch(`${SERVER_ADDRESS}/api/account`, {
            method: 'DELETE',
            credentials: 'include',
        })

        if (!response.ok) {
            console.log(
                'An unexpected error occurred while trying to delete the account',
                response.status,
                response.statusText
            )
            const errorMessage = await getErrorMessage(response)
            if (response.status === 401) {
                await logout()
                showToast({ label: 'Session expired. Logging user out.' })
            } else if (response.status >= 400 && response.status < 500) {
                showToast({
                    label: `Could not delete account. ${errorMessage}`,
                })
            } else if (response.status >= 500) {
                showToast({
                    label: 'Could not delete account. Please try again.',
                })
            }
            return
        }

        resetStorage({
            isDeleteAccount: true,
            setChatFriendData,
            setFriendsData,
            setIsLoggedIn,
            setIsSettingsExpanded,
            setUserData,
        })
        setItemInStorage('username', null)
        showToast({
            label: 'Account has been deleted successfully.',
        })
    } catch (error) {
        console.error(
            'An unexpected error occurred while trying to delete the account',
            error
        )
        showToast({
            label: 'Could not delete account. Please try again.',
        })
    } finally {
        setIsLoading(false)
    }
}
