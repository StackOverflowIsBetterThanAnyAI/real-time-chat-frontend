export const getErrorMessage = async (response: Response) => {
    try {
        const data: unknown = await response.json()
        if (
            typeof data === 'object' &&
            data !== null &&
            'error' in data &&
            typeof data.error === 'string'
        ) {
            return data.error
        }
        return ''
    } catch {
        return ''
    }
}
