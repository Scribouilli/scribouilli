import z from 'zod'

import ScribouilliGitRepo from '../atelier/repo.svelte'
import type { MinimalGitRepository, GitSiteTemplate, ProviderApi, UserRole, OAuthProvider } from '.'
import { NotFoundProviderError, UnauthorizedProviderError, ProviderError } from '.'
import type { BuildStatus } from '#lib/build-status.ts'

const WEBSITE_SCHEMA = z.object({
  name: z.string(),
  id: z.string(),
  domains: z.array(
    z.object({
      name: z.string(),
      domain: z.string(),
      status: z.union([z.literal('pending'), z.literal('ready')])
    })
  ),
  is_ready: z.boolean(),
})

const WEBSITE_LIST_SCHEMA = z.array(WEBSITE_SCHEMA.extend({
  role: z.union([z.literal('editor'), z.literal('owner')]),
}))

export default class ScribouilliBackend implements ProviderApi {
  private accessToken: string | undefined
  private origin
  private authenticatedUser: undefined | { id: string; login: string; email: string }

  constructor({ accessToken, origin }: OAuthProvider) {
    this.accessToken = accessToken
    this.origin = origin
    this.authenticatedUser = undefined
  }

  get apiBaseUrl() {
    return `${this.origin}/api`
  }

  async callAPI(
    url: string,
    requestParams: RequestInit & { headers?: Record<string, string> } = {},
  ) {
    requestParams.headers ??= {}
    requestParams.headers['Authorization'] = 'Bearer ' + this.accessToken

    const httpResp = await fetch(`${this.apiBaseUrl}${url}`, requestParams)
    if (httpResp.status === 404) {
      throw new NotFoundProviderError(404, (await httpResp.text()) || 'Not found')
    }
    if (httpResp.status === 401) {
      this.accessToken = undefined
      throw new UnauthorizedProviderError(404, (await httpResp.text()) || 'Unauthorized')
    }
    if (httpResp.status >= 300) {
      console.warn('Api error:', httpResp.status, await httpResp.text())
      throw new ProviderError(httpResp.status, await httpResp.text())
    }
    return httpResp
  }

  getOauthUsernameAndPassword() {
    if (!this.accessToken) {
      throw new TypeError('Missing accessToken')
    }

    return { username: 'token', password: this.accessToken }
  }

  async getAuthenticatedUser() {
    if (this.authenticatedUser) {
      return this.authenticatedUser
    }

    const response = await this.callAPI(`/profile`)
    const user = await response.json()
    this.authenticatedUser = {
      login: user.email,
      email: user.email,
      id: user.id,
    }
    return this.authenticatedUser
  }

  async getUserEmails() {
    const { email } = await this.getAuthenticatedUser()
    return [
      {
        email,
        primary: true,
      },
    ]
  }

  async isSessionActive() {
    try {
      await this.callAPI(`/profile`)
    } catch (e) {
      if (e === 'INVALIDATE_TOKEN') {
        return false
      }
      throw e
    }
    return true
  }

  async createDefaultRepository(
    { repoPath }: { owner?: string; repoPath: string },
    template: GitSiteTemplate,
  ): Promise<MinimalGitRepository> {
    const response = await this.callAPI(`/websites`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        name: repoPath,
        template_url: template.url,
      }),
    })
    const rawNewRepo = await response.json()
    const newRepo = z.parse(WEBSITE_SCHEMA, rawNewRepo)

    return {
      name: newRepo.name,
      repoPath: newRepo.id,
      owner: undefined,
    }
  }

  async isRepositoryReady(scribouilliGitRepo: ScribouilliGitRepo): Promise<boolean> {
    const response = await this.callAPI(`/websites/${scribouilliGitRepo.repoPath}/ready`)
    const { is_ready } = await response.json()
    return is_ready
  }

  async getCurrentUserRepositories(): Promise<MinimalGitRepository[]> {
    const response = await this.callAPI(`/websites`)
    const rawRepos = await response.json()
    const backendRepos = z.parse(WEBSITE_LIST_SCHEMA, rawRepos)
    const repos = backendRepos.map(repo => {
      return {
        name: repo.name,
        repoPath: repo.id,
        owner: undefined,
      }
    })

    return repos
  }

  async deploy(scribouilliGitRepo: ScribouilliGitRepo): Promise<any> {
    await this.callAPI(`/websites/${scribouilliGitRepo.repoPath}/deployment`, {
      method: 'POST',
    })
  }

  async getPagesWebsiteDeploymentStatus(
    scribouilliGitRepo: ScribouilliGitRepo,
  ): Promise<BuildStatus> {
    const data = await this.callAPI(`/websites/${scribouilliGitRepo.repoPath}/deployment`)
    const { status } = await data.json()
    return status
  }

  async isPagesWebsiteBuilt(scribouilliGitRepo: ScribouilliGitRepo): Promise<boolean> {
    try {
      const response = await this.getPagesWebsiteDeploymentStatus(scribouilliGitRepo)
      return response === 'success'
    } catch {
      return false
    }
  }

  async getPublishedWebsiteURL(
    scribouilliGitRepo: ScribouilliGitRepo,
  ): Promise<string | undefined> {
    const data = await this.callAPI(`/websites/${scribouilliGitRepo.repoPath}/url`)
    const { url } = await data.json()
    return url
  }

  async getUserPermissions(scribouilliGitRepo: ScribouilliGitRepo): Promise<UserRole> {
    const data = await this.callAPI(`/websites/${scribouilliGitRepo.repoPath}/permissions`)
    const { role } = await data.json()
    return role
  }

  async deleteRepository(scribouilliGitRepo: ScribouilliGitRepo): Promise<void> {
    await this.callAPI(`/websites/${scribouilliGitRepo.repoPath}`, {
      method: 'DELETE',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        confirm: true,
      }),
    })
  }

  makeRepoId(_owner: string | undefined, repoPath: string): string {
    return repoPath
  }

  makePublicRepositoryURL(owner: string | undefined, repoPath: string): string {
    const repoId = this.makeRepoId(owner, repoPath)
    return `${this.origin}/websites/${repoId}`
  }
}
