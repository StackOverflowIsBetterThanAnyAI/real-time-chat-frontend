import { SERVER_ADDRESS } from '@/constants'
import { handleUpdateStatusApiProps } from '@/types'
import {
    getErrorMessage,
    setItemInSessionStorage,
    setItemInStorage,
} from '@/utils'

export const handleUpdateStatusApi = async ({
    currentStatus,
    internalStatus,
    logout,
    setApiError,
    setIsEditingStatus,
    setInternalStatus,
    setIsLoading,
    setUserData,
    showToast,
}: handleUpdateStatusApiProps) => {
    setIsLoading(true)
    setApiError('')
    try {
        const response = await fetch(`${SERVER_ADDRESS}/api/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status: internalStatus }),
            credentials: 'include',
        })

        if (!response.ok) {
            setInternalStatus(currentStatus)
            setItemInStorage('status', currentStatus)
            console.log(
                'An unexpected error occurred while trying to update the status',
                response.status,
                response.statusText
            )
            const errorMessage = await getErrorMessage(response)
            if (response.status === 401) {
                await logout()
                showToast({ label: 'Session expired. Logging user out.' })
            } else if (response.status >= 400 && response.status < 500) {
                setApiError(`Could not update status. ${errorMessage}`)
            } else if (response.status >= 500) {
                setApiError('Could not update status. Please try again.')
            }
            return
        }

        setUserData((prev) =>
            prev ? { ...prev, status: internalStatus } : undefined
        )
        setItemInStorage('status', internalStatus)
        setItemInSessionStorage('iseditingstatus', false)
        setInternalStatus(internalStatus)
        setIsEditingStatus(false)
        setApiError('')
    } catch (error) {
        setInternalStatus(currentStatus)
        setItemInStorage('status', currentStatus)
        console.error(
            'An unexpected error occurred while trying to update the status',
            error
        )
        setApiError('Could not update status. Please try again.')
    } finally {
        setIsLoading(false)
    }
}
