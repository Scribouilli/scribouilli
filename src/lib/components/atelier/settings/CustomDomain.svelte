<script lang="ts">
  import Notification from "#lib/components/Notification.svelte"

  import { tick } from "svelte"

  import type ScribouilliGitRepo from "#lib/atelier/repo.svelte.ts"
  import type { CustomDomainVerificationError } from "#lib/providers/index.ts"

  interface Props {
    repo: ScribouilliGitRepo
  }

  let {
    repo
  }: Props = $props()

  let domain = $derived(repo.customDomain)
  let successMessage: string | undefined = $state(undefined)
  let notificationElement: HTMLElement | undefined = $state(undefined)
  let verificationErrors: CustomDomainVerificationError[] = $state([])

  const addCustomDomain = async (e: SubmitEvent) => {
    e.preventDefault()
    resetNotification()

    const form = new FormData(<HTMLFormElement>e.target)
    const domainName = form.get('domain') as string
    await repo.addCustomDomain(domainName)
    displaySuccess('Domaine créé avec succès !')
  }

  const verifyDomain = async (e: SubmitEvent) => {
    e.preventDefault()
    if (!domain) {
      return
    }

    resetNotification()
    let verificationResult = await repo.verifyCustomDomain(domain.domain)
    if (verificationResult.status == 'ready') {
      displaySuccess('Domaine configuré avec succès !')
    } else {
      displayErrors(verificationResult.errors)
    }
  }

  const displaySuccess = (message: string) => {
    successMessage = message
    tick().then(() => notificationElement?.focus())
  }

  const displayErrors = (errors: CustomDomainVerificationError[]) => {
    verificationErrors = errors
    tick().then(() => notificationElement?.focus())
  }

  const resetNotification = () => {
    verificationErrors = []
    successMessage = undefined
  }
</script>

<div class="wrapper white-zone">
  <h2>Configurer un domaine personnalisé</h2>

  <div bind:this={notificationElement} tabindex="-1">
    {#if successMessage}
      <Notification>{successMessage}</Notification>
    {/if}
    {#if verificationErrors.length > 0}
      <Notification type="error">
        La configuration est incorrecte:
        <ul class="list-with-dot">
          {#each verificationErrors as error}
            <li>
              {#if error.error == 'addresses-mismatch'}
                Le domaine n’est pas configuré avec les bonnes adresses IP.
                <ul class="list-with-dot">
                  <li>
                    {#if error.found.length > 0}
                      Adresses trouvées: {error.found.join(', ')}
                    {:else}
                      Aucune adresse trouvée
                    {/if}
                  </li>
                  <li>Adresses requises: {error.require.join(', ')}</li>
                </ul>
              {:else if error.error == 'missing-verification-record'}
                Le domaine n’a pas l’enregistrement TXT de vérification.
                <ul class="list-with-dot">
                  <li>
                    {#if error.found.length > 0}
                      Enregistrements trouvés : {error.found.join(', ')}
                    {:else}
                      Aucun enregistrement trouvé
                    {/if}
                  </li>
                  <li>Enregistrement requis : {error.require}</li>
                </ul>
              {/if}
            </li>
          {/each}
        </ul>
      </Notification>
    {/if}
  </div>

  {#if domain}
    {#if domain.status == 'pending'}
      <form onsubmit={verifyDomain}>
        <p>
          Votre domaine est en attente de vérification.
        </p>
        <p>
          Configurez votre domaine chez votre fournisseur avec les informations suivantes:
        </p>
        <ul class="list-with-dot">
          <li>
            <p>les adresses suivantes sur le domaine <code>{domain.domain}</code> :</p>

            <ul class="list-with-dot">
              {#each domain.addresses as address}
                <li><code>{address}</code></li>
              {/each}
            </ul>
          </li>

          <li>
            <p>un enregistrement TXT sur le domaine <code>_scribouilli.{domain.domain}</code> avec la valeur suivante :<br>
            <code>{domain.verificationString}</code></p>
          </li>
        </ul>

        <details>
          <summary>Voir la configuration DNS</summary>
          <pre>{domain.dnsConfig}</pre>
        </details>

        <div class="action-list">
          <button type="submit" class="btn btn__medium">Tester la configuration</button>
        </div>
      </form>
    {:else}
      Votre domaine <a href="{repo.publishedUrl}">{domain.domain}</a> est correctement configuré et actif !
    {/if}
  {:else}
    <form onsubmit={addCustomDomain}>
      <label for="domain">Nom de domaine</label>
      <input type="text" name="domain" id="domain">

      <div class="action-list">
        <button type="submit" class="btn btn__medium">Commencer la configuration</button>
      </div>
    </form>
  {/if}
</div>
