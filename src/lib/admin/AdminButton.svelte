<script lang="ts">
  import { adminStore } from "../adminStore.svelte";
  import { router } from "../router.svelte";

  let {
    onConnectClick,
  }: {
    onConnectClick: () => void;
  } = $props();

  function handleClick() {
    if (adminStore.isAdminMode) {
      // Already connected — go to admin page
      router.navigate('admin');
    } else {
      // Not connected — show credential modal
      onConnectClick();
    }
  }
</script>

<button
  id="adminBtn"
  class:admin-active={adminStore.isAdminMode}
  onclick={handleClick}
>
  Admin
</button>

<style>
  #adminBtn {
    padding: 0.5rem 1rem;
    border-radius: 0.5rem;
    border: 1px solid var(--border-color, #ccc);
    background: var(--bg-secondary, #f5f5f5);
    color: var(--text-color, #333);
    cursor: pointer;
    font-size: 0.9rem;
    transition: all 0.2s ease;
  }

  #adminBtn:hover {
    background: var(--bg-hover, #e0e0e0);
  }

  #adminBtn.admin-active {
    background: var(--primary-color, #1185fe);
    color: white;
    border-color: var(--primary-color, #1185fe);
  }
</style>
