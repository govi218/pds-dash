<script lang="ts">
  import type { AccountMetadata } from "../pdsfetch";

  let {
    account,
    onConfirm,
    onClose,
  }: {
    account: AccountMetadata;
    onConfirm: () => Promise<void>;
    onClose: () => void;
  } = $props();

  let confirmText = $state("");
  let loading = $state(false);
  let error = $state<string | null>(null);
  const EXPECTED_TEXT = "DELETE";

  async function handleConfirm(e: Event) {
    e.preventDefault();
    if (confirmText !== EXPECTED_TEXT) return;

    error = null;
    loading = true;

    try {
      await onConfirm();
      onClose();
    } catch (err) {
      error = err instanceof Error ? err.message : "Failed to delete account";
    } finally {
      loading = false;
    }
  }

  function handleBackdropClick(e: Event) {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div id="modal-backdrop" onclick={handleBackdropClick}>
  <div id="modal-content" class="danger-modal">
    <h2>Delete Account</h2>

    <div class="warning-banner">
      <strong>Warning:</strong> This action cannot be undone. All data for this account will be permanently deleted.
    </div>

    <div class="account-info">
      <p><strong>Handle:</strong> {account.handle}</p>
      <p><strong>DID:</strong> <code>{account.did}</code></p>
      {#if account.displayName}
        <p><strong>Display Name:</strong> {account.displayName}</p>
      {/if}
    </div>

    <form onsubmit={handleConfirm}>
      <div class="form-group">
        <label for="confirmText">
          Type <strong>{EXPECTED_TEXT}</strong> to confirm:
        </label>
        <input
          type="text"
          id="confirmText"
          bind:value={confirmText}
          disabled={loading}
          autocomplete="off"
          spellcheck="false"
        />
      </div>

      {#if error}
        <div class="error-message">{error}</div>
      {/if}

      <div class="form-actions">
        <button type="button" onclick={onClose} disabled={loading}>
          Cancel
        </button>
        <button
          type="submit"
          class="danger-btn"
          disabled={loading || confirmText !== EXPECTED_TEXT}
        >
          {loading ? "Deleting..." : "Delete Account"}
        </button>
      </div>
    </form>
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
    max-width: 450px;
    width: 90%;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  }

  .danger-modal {
    border: 2px solid var(--danger-color, #dc3545);
  }

  h2 {
    margin: 0 0 1rem;
    font-size: 1.25rem;
    color: var(--danger-color, #dc3545);
  }

  .warning-banner {
    background: var(--danger-bg, #fff3cd);
    border: 1px solid var(--danger-color, #dc3545);
    border-radius: 0.375rem;
    padding: 0.75rem;
    margin-bottom: 1rem;
    font-size: 0.875rem;
  }

  .account-info {
    background: var(--bg-secondary, #f8f9fa);
    border-radius: 0.375rem;
    padding: 0.75rem;
    margin-bottom: 1rem;
  }

  .account-info p {
    margin: 0.25rem 0;
    font-size: 0.875rem;
  }

  .account-info code {
    font-family: monospace;
    font-size: 0.75rem;
    background: var(--bg-code, #e9ecef);
    padding: 0.125rem 0.25rem;
    border-radius: 0.25rem;
    word-break: break-all;
  }

  .form-group {
    margin-bottom: 1rem;
  }

  label {
    display: block;
    font-size: 0.875rem;
    margin-bottom: 0.5rem;
  }

  input {
    width: 100%;
    padding: 0.625rem;
    border: 1px solid var(--border-color, #ccc);
    border-radius: 0.375rem;
    font-size: 1rem;
    background: var(--bg-input, #fff);
    color: var(--text-color, #333);
  }

  input:focus {
    outline: none;
    border-color: var(--danger-color, #dc3545);
    box-shadow: 0 0 0 3px rgba(220, 53, 69, 0.15);
  }

  input:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .error-message {
    color: var(--danger-color, #dc3545);
    font-size: 0.875rem;
    margin-bottom: 1rem;
    padding: 0.5rem;
    background: var(--danger-bg, #ffe6e6);
    border-radius: 0.25rem;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
    margin-top: 1.5rem;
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

  .danger-btn {
    background: var(--danger-color, #dc3545) !important;
    color: white !important;
    border-color: var(--danger-color, #dc3545) !important;
  }

  .danger-btn:hover:not(:disabled) {
    background: #c82333 !important;
    border-color: #c82333 !important;
  }
</style>
