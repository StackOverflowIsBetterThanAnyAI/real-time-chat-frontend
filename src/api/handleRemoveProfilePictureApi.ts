import { SERVER_ADDRESS } from '@/constants'
import { handleRemoveProfilePictureApiProps } from '@/types'
import { getErrorMessage, setItemInStorage } from '@/utils'

export const handleRemoveProfilePictureApi = async ({
    logout,
    setIsLoading,
    setUserData,
    showToast,
}: handleRemoveProfilePictureApiProps) => {
    setIsLoading(true)
    try {
        const formData = new FormData()
        formData.append('remove', 'true')

        const response = await fetch(`${SERVER_ADDRESS}/api/profile-picture`, {
            method: 'POST',
            body: formData,
            credentials: 'include',
        })

        if (!response.ok) {
            console.log(
                'An unexpected error occurred while trying to remove the profile picture',
                response.status,
                response.statusText
            )
            const errorMessage = await getErrorMessage(response)
            if (response.status === 401) {
                await logout()
                showToast({ label: 'Session expired. Logging user out.' })
            } else if (response.status >= 400 && response.status < 500) {
                showToast({
                    label: `Could not remove profile pciture. ${errorMessage}`,
                })
            } else if (response.status >= 500) {
                showToast({
                    label: 'Could not remove profile picture. Please try again.',
                })
            }
            return
        }

        setItemInStorage('profilepicture', null)
        setUserData((prev) =>
            prev ? { ...prev, profilePicture: null } : undefined
        )
    } catch (error) {
        console.error(
            'An unexpected error occurred while trying to remove profile picture',
            error
        )
        showToast({
            label: 'Could not remove profile picture. Please try again.',
        })
    } finally {
        setIsLoading(false)
    }
}
