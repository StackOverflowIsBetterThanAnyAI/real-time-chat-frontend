import { AUTH_REQUEST_TIMEOUT_MS, SERVER_ADDRESS } from '@/constants'
import { handleLoginApiProps } from '@/types'
import { getErrorMessage, setItemInStorage } from '@/utils'

export const handleLoginApi = async ({
    password,
    setApiError,
    setIsLoading,
    setIsLoggedIn,
    userName,
}: handleLoginApiProps) => {
    setIsLoading(true)
    setApiError('')
    try {
        const response = await fetch(`${SERVER_ADDRESS}/api/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ userName, password }),
            credentials: 'include',
            signal: AbortSignal.timeout(AUTH_REQUEST_TIMEOUT_MS),
        })

        if (!response.ok) {
            setIsLoggedIn(false)
            setItemInStorage('isloggedin', false)
            console.log(
                'An unexpected error occurred while trying to login',
                response.status,
                response.statusText
            )
            const errorMessage = await getErrorMessage(response)
            if (response.status >= 400 && response.status < 500) {
                setApiError(`Could not login user. ${errorMessage}`)
            } else if (response.status >= 500) {
                setApiError('Could not login user. Please try again.')
            }
            return
        }

        setIsLoggedIn(true)
        setItemInStorage('isloggedin', true)
        setApiError('')
    } catch (error) {
        setIsLoggedIn(false)
        setItemInStorage('isloggedin', false)
        if (error instanceof DOMException && error.name === 'TimeoutError') {
            console.error('Login request timed out')
            setApiError(
                'The server is currently experiencing problems. Please try again later.'
            )
            return
        }
        console.error(
            'An unexpected error occurred while trying to login',
            error
        )
        setApiError('Could not login user. Please try again.')
    } finally {
        setIsLoading(false)
    }
}
