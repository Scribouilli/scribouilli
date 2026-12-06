import { goto } from '$app/navigation'
import { resolve } from '$app/paths'
import { logout } from './user'
import { clearCache } from './storage'
import { ProviderError, NotFoundProviderError, UnauthorizedProviderError } from './providers'

import { Errors as GitErrors } from 'isomorphic-git'

export const error: ScribouilliError = $state({
  error: null,
})

export interface ScribouilliError {
  error: Error | null
}

/**
 * @summary Handle errors catched by Promises
 */
export const handleErrors = (thisError: unknown) => {
  clearCache()
  if (thisError instanceof UnauthorizedProviderError) {
    console.info('[invalid token] loging out')
    logout()
  } else if (
    thisError instanceof NotFoundProviderError
    || thisError instanceof GitErrors.HttpError
  ) {
    console.info('[NOT_FOUND] redirecting to /atelier')
    goto(resolve('/atelier'))
  } else {
    if (thisError instanceof ProviderError) {
      console.warn(`Api error: ${thisError}`)
    } else {
      console.warn(`Error: ${thisError}`)
    }

    if (thisError instanceof Error) {
      error.error = thisError
    } else {
      error.error = new Error(thisError as string)
    }
  }
}
