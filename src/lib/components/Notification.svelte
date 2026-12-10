<script lang="ts">
  import IconError from "./icons/IconError.svelte"
  import IconSuccess from "./icons/IconSuccess.svelte"

  import type { Snippet } from "svelte"

  interface Props {
    type?: 'success' | 'error'
    children: Snippet
  }

  let {
    type: notificationType = 'success',
    children,
  }: Props = $props()

</script>

<div class="notification {notificationType}">
  {#if notificationType == 'success'}
    <IconSuccess />
  {:else if notificationType == 'error'}
    <IconError />
  {/if}
  {@render children()}
</div>

<style>
  .notification {
    text-align: initial;
    border-radius: .25rem;
    padding: .5em;
    margin-bottom: 1em;
  }

  .notification.success {
    background-color: #b8fec9;
    color: #11552b;
  }

  .notification.error {
    background-color: #ffe9e6;
    color: #b34000;
  }
</style>
