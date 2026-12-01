import { SERVER_ADDRESS } from '@/constants'
import { handleUploadProfilePictureApiProps } from '@/types'
import { getErrorMessage, setItemInStorage } from '@/utils'

const convertFileToBase64 = (file: File) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = (error) => reject(error)
    })
}

export const handleUploadProfilePictureApi = async ({
    e,
    logout,
    setIsLoading,
    setUserData,
    showToast,
}: handleUploadProfilePictureApiProps) => {
    setIsLoading(true)
    try {
        const file = e.target.files?.[0]
        if (!file) {
            return
        }

        const validExtensionRegex = /\.(jpg|jpeg|png|webp)$/i
        if (!validExtensionRegex.test(file.name)) {
            showToast({
                label: 'Invalid file extension. Only .jpg, .jpeg, .png, and .webp are allowed.',
            })
            return
        }

        if (file.name.length > 192) {
            showToast({
                label: 'File name is too long.',
            })
            return
        }

        const maxSizeInBytes = 2 * 1024 * 1024
        if (file.size > maxSizeInBytes) {
            showToast({
                label: 'File is too large. Maximum size is 2MB.',
            })
            return
        }

        const base64String = await convertFileToBase64(file)

        const response = await fetch(`${SERVER_ADDRESS}/api/profile-picture`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ profilePicture: base64String }),
            credentials: 'include',
        })

        if (!response.ok) {
            console.log(
                'An unexpected error occurred while trying to upload the profile picture',
                response.status,
                response.statusText
            )
            const errorMessage = await getErrorMessage(response)
            if (response.status === 401) {
                await logout()
                showToast({ label: 'Session expired. Logging user out.' })
            } else if (response.status >= 400 && response.status < 500) {
                showToast({
                    label: `Could not upload profile pciture. ${errorMessage}`,
                })
            } else if (response.status >= 500) {
                showToast({
                    label: 'Could not upload profile picture. Please try again.',
                })
            }
            return
        }

        const data: { profilePicture: string } = await response.json()
        setItemInStorage('profilepicture', data.profilePicture)
        setUserData((prev) =>
            prev ? { ...prev, profilePicture: data.profilePicture } : undefined
        )
    } catch (error) {
        console.error(
            'An unexpected error occurred while trying to upload profile picture',
            error
        )
        showToast({
            label: 'Could not upload profile picture. Please try again.',
        })
    } finally {
        setIsLoading(false)
    }
}
