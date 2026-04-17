<script lang="ts">
  import { getCredentials } from "../adminStore.svelte";
  import { adminCreateAccount } from "../adminFetch";

  let {
    onClose,
    initialInviteCode = "",
  }: {
    onClose: () => void;
    initialInviteCode?: string;
  } = $props();

  let handle = $state("");
  let email = $state("");
  let password = $state("");
  let inviteCode = $state(initialInviteCode);
  let loading = $state(false);
  let error = $state<string | null>(null);
  let success = $state<{ did: string; handle: string } | null>(null);

  async function handleSubmit(e: Event) {
    e.preventDefault();
    error = null;
    loading = true;

    try {
      if (!handle.trim()) throw new Error("Handle is required");
      if (!email.trim()) throw new Error("Email is required");
      if (!password) throw new Error("Password is required");
      if (!inviteCode.trim()) throw new Error("Invite code is required");

      // Validate handle format (basic check)
      if (!/^[a-zA-Z0-9.-]+$/.test(handle)) {
        throw new Error("Handle can only contain letters, numbers, dots, and hyphens");
      }

      const creds = getCredentials();
      if (!creds) {
        throw new Error("Not connected to admin");
      }

      const result = await adminCreateAccount(creds.pdsUrl, {
        handle: handle.trim(),
        email: email.trim(),
        password,
        inviteCode: inviteCode.trim(),
      });

      success = result;
    } catch (err) {
      error = err instanceof Error ? err.message : "Failed to create account";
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
  <div id="modal-content">
    {#if success}
      <h2>Account Created!</h2>

      <div class="success-message">
        The account has been created successfully.
      </div>

      <div class="account-details">
        <p><strong>Handle:</strong> {success.handle}</p>
        <p><strong>DID:</strong> <code>{success.did}</code></p>
      </div>

      <div class="form-actions">
        <button type="button" onclick={onClose}>
          Done
        </button>
      </div>
    {:else}
      <h2>Create Account</h2>

      <form onsubmit={handleSubmit}>
        <div class="form-group">
          <label for="handle">Handle</label>
          <input
            type="text"
            id="handle"
            bind:value={handle}
            placeholder="username.bsky.social"
            disabled={loading}
          />
        </div>

        <div class="form-group">
          <label for="email">Email</label>
          <input
            type="email"
            id="email"
            bind:value={email}
            placeholder="user@example.com"
            disabled={loading}
          />
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input
            type="password"
            id="password"
            bind:value={password}
            placeholder="Create a secure password"
            disabled={loading}
          />
        </div>

        <div class="form-group">
          <label for="inviteCode">Invite Code</label>
          <input
            type="text"
            id="inviteCode"
            bind:value={inviteCode}
            placeholder="Invite code"
            disabled={loading}
          />
        </div>

        {#if error}
          <div class="error-message">{error}</div>
        {/if}

        <div class="form-actions">
          <button type="button" onclick={onClose} disabled={loading}>
            Cancel
          </button>
          <button type="submit" class="primary" disabled={loading}>
            {loading ? "Creating..." : "Create Account"}
          </button>
        </div>
      </form>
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
    margin: 0 0 1.5rem;
    font-size: 1.25rem;
  }

  .form-group {
    margin-bottom: 1rem;
  }

  label {
    display: block;
    font-size: 0.875rem;
    margin-bottom: 0.25rem;
    font-weight: 500;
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
    border-color: var(--primary-color, #007bff);
    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.15);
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

  .success-message {
    color: var(--success-color, #28a745);
    font-size: 0.875rem;
    margin-bottom: 1rem;
    padding: 0.5rem;
    background: var(--success-bg, #d4edda);
    border-radius: 0.25rem;
  }

  .account-details {
    background: var(--bg-secondary, #f8f9fa);
    border-radius: 0.375rem;
    padding: 0.75rem;
    margin-bottom: 1.5rem;
  }

  .account-details p {
    margin: 0.25rem 0;
    font-size: 0.875rem;
  }

  .account-details code {
    font-family: monospace;
    font-size: 0.75rem;
    background: var(--bg-code, #e9ecef);
    padding: 0.125rem 0.25rem;
    border-radius: 0.25rem;
    word-break: break-all;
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

  button.primary {
    background: var(--primary-color, #007bff);
    color: white;
    border-color: var(--primary-color, #007bff);
  }

  button.primary:hover:not(:disabled) {
    background: var(--primary-hover, #0056b3);
  }
</style>
