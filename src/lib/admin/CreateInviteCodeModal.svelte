<script lang="ts">
  import { getCredentials } from "../adminStore.svelte";
  import { adminCreateInviteCode } from "../adminFetch";

  let {
    onClose,
    onUseForAccount,
  }: {
    onClose: () => void;
    onUseForAccount: (code: string) => void;
  } = $props();

  let loading = $state(false);
  let error = $state<string | null>(null);
  let inviteCode = $state<string | null>(null);
  let copied = $state(false);

  async function handleGenerate() {
    error = null;
    loading = true;

    try {
      const creds = getCredentials();
      if (!creds) {
        throw new Error("Not connected to admin");
      }

      const result = await adminCreateInviteCode(creds.pdsUrl, creds.token);
      inviteCode = result.code;
    } catch (err) {
      error = err instanceof Error ? err.message : "Failed to create invite code";
    } finally {
      loading = false;
    }
  }

  async function handleCopy() {
    if (!inviteCode) return;

    try {
      await navigator.clipboard.writeText(inviteCode);
      copied = true;
      setTimeout(() => {
        copied = false;
      }, 2000);
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = inviteCode;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      copied = true;
      setTimeout(() => {
        copied = false;
      }, 2000);
    }
  }

  function handleBackdropClick(e: Event) {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }

  function handleUseForAccountClick() {
    if (inviteCode) {
      onUseForAccount(inviteCode);
    }
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div id="modal-backdrop" onclick={handleBackdropClick}>
  <div id="modal-content">
    <h2>Create Invite Code</h2>

    {#if !inviteCode}
      <p class="description">
        Generate a new invite code that can be used to create an account on this PDS.
      </p>

      {#if error}
        <div class="error-message">{error}</div>
      {/if}

      <div class="form-actions">
        <button type="button" onclick={onClose} disabled={loading}>
          Cancel
        </button>
        <button type="button" class="primary" onclick={handleGenerate} disabled={loading}>
          {loading ? "Generating..." : "Generate Code"}
        </button>
      </div>
    {:else}
      <div class="success-message">
        Invite code created successfully!
      </div>

      <div class="invite-code-display">
        <code>{inviteCode}</code>
        <button onclick={handleCopy} class="copy-btn">
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      <div class="form-actions">
        <button type="button" onclick={onClose}>
          Done
        </button>
        <button
          type="button"
          class="primary"
          onclick={handleUseForAccountClick}
        >
          Create Account with Code
        </button>
      </div>
    {/if}
  </div>
</div>

<style>
  #modal-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  #modal-content {
    background: var(--bg-primary, #fff);
    color: var(--text-color, #333);
    padding: 2rem;
    border-radius: 0.75rem;
    max-width: 400px;
    width: 90%;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  }

  h2 {
    margin: 0 0 1rem;
    font-size: 1.25rem;
  }

  .description {
    font-size: 0.875rem;
    color: var(--text-muted, #666);
    margin-bottom: 1.5rem;
  }

  .error-message {
    color: var(--danger-color, #dc3545);
    font-size: 0.875rem;
    margin-bottom: 1rem;
    padding: 0.5rem;
    background: var(--danger-bg, #ffe6e6);
    border-radius: 0.25rem;
  }

  .success-message {
    color: var(--success-color, #28a745);
    font-size: 0.875rem;
    margin-bottom: 1rem;
    padding: 0.5rem;
    background: var(--success-bg, #d4edda);
    border-radius: 0.25rem;
  }

  .invite-code-display {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 1rem;
    background: var(--bg-secondary, #f8f9fa);
    border-radius: 0.5rem;
    margin-bottom: 1.5rem;
  }

  .invite-code-display code {
    flex: 1;
    font-family: monospace;
    font-size: 1rem;
    word-break: break-all;
  }

  .copy-btn {
    padding: 0.375rem 0.75rem;
    border-radius: 0.25rem;
    border: 1px solid var(--border-color, #ccc);
    background: var(--bg-primary, #fff);
    color: var(--text-color, #333);
    cursor: pointer;
    font-size: 0.8rem;
    white-space: nowrap;
  }

  .copy-btn:hover {
    background: var(--bg-hover, #e0e0e0);
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
  }

  button {
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    border: 1px solid var(--border-color, #ccc);
    background: var(--bg-secondary, #f5f5f5);
    color: var(--text-color, #333);
    cursor: pointer;
    font-size: 0.9rem;
  }

  button:hover:not(:disabled) {
    background: var(--bg-hover, #e0e0e0);
  }

  button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  button.primary {
    background: var(--primary-color, #007bff);
    color: white;
    border-color: var(--primary-color, #007bff);
  }

  button.primary:hover:not(:disabled) {
    background: var(--primary-hover, #0056b3);
  }
</style>
