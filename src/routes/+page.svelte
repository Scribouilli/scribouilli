<script lang="ts">
  import { redirectForRepos } from '#lib/user.ts'
  import { onMount } from 'svelte'
  import heartsLoader from '#lib/assets/images/hearts.svg'
  import { getAtelier } from '#lib/atelier/index.svelte.ts'
  import { resolve } from '$app/paths'

  let showWelcome = $state(false)
  const atelier = getAtelier()

  onMount(async () => {
    try {
      await atelier
        .ensureProvider()
        .then(({ api }) => api.getCurrentUserRepositories())
        .then(redirectForRepos)
    } catch (e) {
      console.log('failed to load acount from storage, showing welcome screen', e)
      atelier.logout()
      showWelcome = true
    }
  })
</script>

<div class="container">
  {#if atelier.status !== 'signed-out'}
    <h1>Nous regardons si vous avez plusieurs sites Scribouilli…</h1>
    <div class="loader">
      <img src={heartsLoader} alt="cœur sur toi le temps que ça charge" />
    </div>
  {:else if showWelcome}
    <h1>Créez votre petit site facilement !</h1>
    <div class="action-list">
      <a href={resolve("/connexion")} class="btn">C'est parti !</a>
    </div>
  {/if}
</div>
