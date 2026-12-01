import { SERVER_ADDRESS } from '@/constants'
import { handleFetchStatisticsApiProps, StatisticsType } from '@/types'
import { getErrorMessage, setItemInSessionStorage } from '@/utils'

export const handleFetchStatisticsApi = async ({
    logout,
    setIsLoading,
    setUserStatistics,
    showToast,
}: handleFetchStatisticsApiProps) => {
    setIsLoading(true)
    try {
        const response = await fetch(`${SERVER_ADDRESS}/api/statistics`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
        })

        if (!response.ok) {
            console.log(
                'An unexpected error occurred while trying to fetch your statistics',
                response.status,
                response.statusText
            )
            const errorMessage = await getErrorMessage(response)
            if (response.status === 401) {
                await logout()
                showToast({ label: 'Session expired. Logging user out.' })
            } else if (response.status >= 400 && response.status < 500) {
                showToast({
                    label: `Could not fetch statsitcs. ${errorMessage}`,
                })
            } else if (response.status >= 500) {
                showToast({
                    label: 'Could not fetch statistics. Please try again.',
                })
            }
            return
        }

        const data: StatisticsType = await response.json()
        setUserStatistics(data)
        setItemInSessionStorage('userstatistics', data)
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
            'An unexpected error occurred while trying to fetch your statistics',
            error
        )
        showToast({
            label: 'Could not fetch statistics. Please try again.',
        })
    } finally {
        setIsLoading(false)
    }
}
