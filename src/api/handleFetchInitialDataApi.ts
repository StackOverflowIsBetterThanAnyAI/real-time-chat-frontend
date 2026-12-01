import { SERVER_ADDRESS } from '@/constants'
import {
    FriendType,
    handleFetchInitialDataApiProps,
    UserDataProps,
} from '@/types'
import {
    getErrorMessage,
    setItemInSessionStorage,
    setItemInStorage,
} from '@/utils'

export const handleFetchInitialDataApi = async ({
    logout,
    setFriendsData,
    setIsLoading,
    setUserData,
    showToast,
}: handleFetchInitialDataApiProps) => {
    setIsLoading(true)
    try {
        const [userResponse, friendsResponse] = await Promise.all([
            fetch(`${SERVER_ADDRESS}/api/me`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
            }),
            fetch(`${SERVER_ADDRESS}/api/friends`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
            }),
        ])

        if (!userResponse.ok) {
            console.log(
                'An unexpected error occurred while trying to fetch user data',
                userResponse.status,
                userResponse.statusText
            )
            const errorMessage = await getErrorMessage(userResponse)
            if (userResponse.status === 401) {
                await logout()
                showToast({ label: 'Session expired. Logging user out.' })
            } else if (userResponse.status >= 400) {
                showToast({
                    label: `Could not fetch user data. ${errorMessage}`,
                })
            }
            return
        }

        if (!friendsResponse.ok) {
            console.log(
                'An unexpected error occurred while trying to fetch your friends',
                friendsResponse.status,
                friendsResponse.statusText
            )
            const errorMessage = await getErrorMessage(friendsResponse)
            if (friendsResponse.status === 401) {
                await logout()
                showToast({ label: 'Session expired. Logging user out.' })
            } else if (
                friendsResponse.status >= 400 &&
                friendsResponse.status < 500
            ) {
                showToast({ label: `Could not fetch friends. ${errorMessage}` })
            } else if (friendsResponse.status >= 500) {
                showToast({
                    label: 'Could not fetch friends. Please try again.',
                })
            }
            return
        }

        const userData: UserDataProps = await userResponse.json()
        setUserData({
            profilePicture: userData.profilePicture,
            status: userData.status,
            userName: userData.userName,
        })
        setItemInStorage('profilepicture', userData.profilePicture)
        setItemInStorage('status', userData.status)
        setItemInStorage('username', userData.userName)

        const friendsData: FriendType[] = await friendsResponse.json()
        setFriendsData(friendsData)
        setItemInSessionStorage('friendsdata', friendsData)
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
            'An unexpected error occurred while trying to fetch user data',
            error
        )
    } finally {
        setIsLoading(false)
    }
}
