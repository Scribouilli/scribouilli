import * as config from './config.ts'

export * from './config.ts'

export const PROVIDERS = [
  {
    id: 'localhost',
    type: 'scribouilli',
    origin: 'http://localhost:3000',
    name: 'Scribouilli',
    description: `<strong>Scribouilli</strong>, vous pouvez utilizer Scribouilli pour héberger directement votre site.`,
    signupEnabled: false,
  },
  ...config.PROVIDERS
]
export const PROVIDERS_MAP = new Map(PROVIDERS.map(provider => [provider.id, provider]))
