import {
  makeOAuthServiceAPI,
  type OAuthProvider,
  type ScribouilliBackendProvider,
} from './providers'
import { browser } from '$app/env'
import type { RepoCache } from './atelier/repo.svelte'
import type { AccountCache } from './atelier/account.svelte'
import {
  OAUTH_PROVIDER_STORAGE_KEY,
  REPOS_CACHE_KEY,
  PROVIDERS_MAP,
  ACCOUNT_CACHE_KEY,
  REPO_LIST_CACHE_KEY,
} from '@env/config'
import type { RepoListCache } from './atelier/repo-list.svelte'

export function loadProvider(): ScribouilliBackendProvider | undefined {
  if (browser) {
    const providerRaw = localStorage.getItem(OAUTH_PROVIDER_STORAGE_KEY)
    const provider = providerRaw ? (JSON.parse(providerRaw) as OAuthProvider) : undefined
    const providerConfig = PROVIDERS_MAP.get(provider?.id ?? '')

    if (provider && providerConfig) {
      return {
        api: makeOAuthServiceAPI(provider),
        config: providerConfig,
      }
    } else if (provider) {
      console.warn(`Unkown provider ${provider.id}`)
    }
  }
}

export function saveProvider(oAuthProvider: OAuthProvider) {
  if (browser) {
    localStorage.setItem(OAUTH_PROVIDER_STORAGE_KEY, JSON.stringify(oAuthProvider))
  }
}

export function clear() {
  if (browser) {
    localStorage.clear()
    sessionStorage.clear()
  }
}

export function clearCache() {
  if (browser) {
    sessionStorage.clear()
  }
}

export const cache = {
  loadRepo: () => {
    if (browser) {
      const rawSyncedRepos = sessionStorage.getItem(REPOS_CACHE_KEY)
      if (rawSyncedRepos) {
        return JSON.parse(rawSyncedRepos) as RepoCache
      }
    }

    return {}
  },

  saveRepo: (repos: RepoCache) => {
    if (browser) {
      sessionStorage.setItem(REPOS_CACHE_KEY, JSON.stringify(repos))
    }
  },

  loadRepoList: () => {
    if (browser) {
      const rawRepoList = sessionStorage.getItem(REPO_LIST_CACHE_KEY)
      if (rawRepoList) {
        return JSON.parse(rawRepoList) as RepoListCache
      }
    }

    return {}
  },

  saveRepoList: (repos: RepoListCache) => {
    if (browser) {
      sessionStorage.setItem(REPO_LIST_CACHE_KEY, JSON.stringify(repos))
    }
  },

  loadAccount: () => {
    if (browser) {
      const rawAccount = sessionStorage.getItem(ACCOUNT_CACHE_KEY)
      if (rawAccount) {
        return JSON.parse(rawAccount) as AccountCache
      }
    }

    return {}
  },

  saveAccount: (repos: AccountCache) => {
    if (browser) {
      sessionStorage.setItem(ACCOUNT_CACHE_KEY, JSON.stringify(repos))
    }
  },
}
