<script lang="ts">
  import SiteCreationLoader from '#lib/components/atelier/SiteCreationLoader.svelte'
  import { DEFAULT_TEMPLATE, TEMPLATES } from '#lib/config.ts'
  import type { GitSiteTemplate } from '#lib/providers/index.ts'
  import { makeAtelierListPageURL } from '#lib/urls.ts'
  import { goto } from '$app/navigation'
  import { getAtelier } from '#lib/atelier/index.svelte.ts'
  import { handleErrors } from '#lib/error.svelte.ts'

  let atelier = getAtelier()
  let name = $state('')
  let loading = $state(false)
  let hasError = $state(false)

  let selectedTemplate: GitSiteTemplate = $state(DEFAULT_TEMPLATE)

  const onSubmit = async (e: SubmitEvent) => {
    e.preventDefault()

    loading = true

    // Pour le moment on crée forcément un dépôt sur son propre compte.
    // Peut-être dans le futur on permettra de sélectionner une organisation
    // directement depuis Scribouilli.
    // Pour le moment on fait comme ça, et on documente comment transférer un
    // dépôt perso dans une organisation, via l'interface GitHub, pour les
    // utilisateurices avancé.es

    try {
      const repo = await atelier.createRepo({
        owner: atelier.account.login,
        repoName: name,
        template: selectedTemplate,
      })

      await goto(makeAtelierListPageURL(repo))
    } catch (error: any) {
      console.warn(`Failed to create repository: ${error}`)
      handleErrors(error)
      loading = false
      hasError = true
    }
  }
</script>

<svelte:head>
  <title>Créer un nouveau site — L’atelier de Scribouilli</title>
</svelte:head>

<div class="narrow-container">
  {#if loading}
    <SiteCreationLoader />
  {:else}
    <h1>Créer un nouveau site</h1>

    <form onsubmit={onSubmit}>
      <div>
        <label for="name">Nom de votre site</label>
        <input bind:value={name} type="text" id="name" required />
      </div>

      <div>
        <label for="template">Je veux créer :</label>
        <select id="template" bind:value={selectedTemplate}>
          {#each TEMPLATES as template}
            <option value={template} selected={template === DEFAULT_TEMPLATE}
              >{template.description}</option
            >
          {/each}
        </select>
      </div>

      <div class="actions-zone">
        {#if hasError}
          <div class="error-message">
            Il y a un <strong>souci de notre côté</strong>. Vous pouvez réessayer dans une heure ou
            demain. Si le problème persiste, vous pouvez nous contacter.
          </div>
        {:else}
          <button type="submit" class="btn__medium btn" disabled={loading}>
            Créer mon nouveau site
          </button>
        {/if}
      </div>
    </form>
  {/if}
</div>

<style lang="css">
  label[for='template'] {
    margin-top: 1rem;
  }
</style>
