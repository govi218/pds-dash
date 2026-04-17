<script lang="ts">
  import { router } from "../router.svelte";
  import { adminStore, getCredentials, disconnect } from "../adminStore.svelte";
  import { adminDeleteAccount } from "../adminFetch";
  import { getAllMetadataFromPds, type AccountMetadata } from "../pdsfetch";
  import AdminConnectModal from "./AdminConnectModal.svelte";
  import DeleteConfirmModal from "./DeleteConfirmModal.svelte";
  import CreateInviteCodeModal from "./CreateInviteCodeModal.svelte";
  import CreateAccountModal from "./CreateAccountModal.svelte";

  // Modal state
  let showConnectModal = $state(false);
  let showDeleteModal = $state(false);
  let showInviteCodeModal = $state(false);
  let showCreateAccountModal = $state(false);
  let accountToDelete = $state<AccountMetadata | null>(null);
  let lastInviteCode = $state("");

  const accountsPromise = getAllMetadataFromPds();

  function handleDeleteAccount(account: AccountMetadata) {
    accountToDelete = account;
    showDeleteModal = true;
  }

  async function confirmDeleteAccount() {
    if (!accountToDelete) return;
    const creds = getCredentials();
    if (!creds) throw new Error("Not connected to admin");
    await adminDeleteAccount(creds.pdsUrl, creds.token, accountToDelete.did);
  }

  function handleUseInviteCode(code: string) {
    lastInviteCode = code;
    showInviteCodeModal = false;
    showCreateAccountModal = true;
  }

  function handleDisconnect() {
    disconnect();
    router.back();
  }
</script>

<div id="admin-page">
  <header id="admin-header">
    <div id="admin-header-left">
      <button class="back-btn" onclick={() => router.back()}>
        &larr; Dashboard
      </button>
      <h1>Admin</h1>
    </div>
    {#if adminStore.isAdminMode}
      <div id="admin-header-right">
        <span class="connected-badge">
          {getCredentials()?.pdsUrl}
        </span>
        <button class="disconnect-btn" onclick={handleDisconnect}>
          Disconnect
        </button>
      </div>
    {/if}
  </header>

  {#if !adminStore.isAdminMode}
    <div id="admin-connect-prompt">
      <div class="prompt-card">
        <h2>Connect to PDS</h2>
        <p>Enter your PDS admin credentials to manage accounts and invite codes.</p>
        <button class="primary-btn" onclick={() => showConnectModal = true}>
          Connect
        </button>
      </div>
    </div>
  {:else}
    <div id="admin-content">
      <div id="admin-actions">
        <button class="action-card" onclick={() => showInviteCodeModal = true}>
          <span class="action-icon">+</span>
          <span class="action-label">Create Invite Code</span>
          <span class="action-desc">Generate a code for new signups</span>
        </button>

        <button class="action-card" onclick={() => showCreateAccountModal = true}>
          <span class="action-icon">@</span>
          <span class="action-label">Create Account</span>
          <span class="action-desc">Register a new user on this PDS</span>
        </button>
      </div>

      <div id="admin-accounts">
        <h2>Accounts</h2>
        {#await accountsPromise}
          <p class="loading-text">Loading accounts...</p>
        {:then accounts}
          <div id="admin-accounts-list">
            {#each accounts as account}
              <div class="admin-account-row">
                <div class="admin-account-info">
                  {#if account.avatarCid}
                    <img
                      class="admin-avatar"
                      alt="avatar of {account.displayName}"
                      src="{getCredentials()?.pdsUrl}/xrpc/com.atproto.sync.getBlob?did={account.did}&cid={account.avatarCid}"
                    />
                  {:else}
                    <div class="admin-avatar-placeholder"></div>
                  {/if}
                  <div class="admin-account-text">
                    <span class="admin-account-name">
                      {account.displayName || account.handle || account.did}
                    </span>
                    <span class="admin-account-handle">
                      {account.handle}
                    </span>
                  </div>
                </div>
                <button
                  class="delete-btn"
                  onclick={() => handleDeleteAccount(account)}
                  title="Delete account"
                >
                  Delete
                </button>
              </div>
            {/each}
          </div>
        {:catch error}
          <p class="error-text">Failed to load accounts: {error.message}</p>
        {/await}
      </div>
    </div>
  {/if}
</div>

{#if showConnectModal}
  <AdminConnectModal onClose={() => showConnectModal = false} />
{/if}

{#if showDeleteModal && accountToDelete}
  <DeleteConfirmModal
    account={accountToDelete}
    onConfirm={confirmDeleteAccount}
    onClose={() => {
      showDeleteModal = false;
      accountToDelete = null;
    }}
  />
{/if}

{#if showInviteCodeModal}
  <CreateInviteCodeModal
    onClose={() => showInviteCodeModal = false}
    onUseForAccount={handleUseInviteCode}
  />
{/if}

{#if showCreateAccountModal}
  <CreateAccountModal
    onClose={() => showCreateAccountModal = false}
    initialInviteCode={lastInviteCode}
  />
{/if}

<style>
  #admin-page {
    width: 100%;
    max-width: 800px;
    margin: 0 auto;
    padding: 24px;
    min-height: 100vh;
    text-align: left;
  }

  #admin-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32px;
    flex-wrap: wrap;
    gap: 16px;
  }

  #admin-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  #admin-header-left h1 {
    margin: 0;
    font-size: 1.5em;
  }

  #admin-header-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .back-btn {
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid var(--border-color, #373a40);
    background: var(--bg-secondary, #2c2e33);
    color: var(--text-color, #c1c2c5);
    cursor: pointer;
    font-size: 0.85rem;
    transition: background-color 0.15s;
  }

  .back-btn:hover {
    background: var(--bg-hover, #373a40);
  }

  .connected-badge {
    font-size: 0.8rem;
    font-family: monospace;
    color: var(--text-muted, #868e96);
    background: var(--bg-secondary, #2c2e33);
    padding: 4px 10px;
    border-radius: 4px;
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .disconnect-btn {
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid var(--danger-color, #fa5252);
    background: transparent;
    color: var(--danger-color, #fa5252);
    cursor: pointer;
    font-size: 0.85rem;
    transition: background-color 0.15s, color 0.15s;
  }

  .disconnect-btn:hover {
    background: var(--danger-color, #fa5252);
    color: white;
  }

  /* Connect prompt */
  #admin-connect-prompt {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 40vh;
  }

  .prompt-card {
    text-align: center;
    padding: 48px;
    border: 1px solid var(--border-color, #373a40);
    border-radius: 12px;
    background: var(--content-background-color, #25262b);
    max-width: 400px;
  }

  .prompt-card h2 {
    margin: 0 0 12px;
    font-size: 1.3rem;
    color: var(--text-heading-color, #e4e6eb);
  }

  .prompt-card p {
    margin: 0 0 24px;
    color: var(--text-muted, #868e96);
    font-size: 0.9rem;
  }

  .primary-btn {
    padding: 10px 24px;
    border-radius: 8px;
    border: none;
    background: var(--primary-color, #1185fe);
    color: white;
    cursor: pointer;
    font-size: 0.95rem;
    font-weight: 500;
    transition: background-color 0.15s;
  }

  .primary-btn:hover {
    background: var(--primary-hover, #0070e0);
  }

  /* Actions */
  #admin-content {
    display: flex;
    flex-direction: column;
    gap: 32px;
  }

  #admin-actions {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 16px;
  }

  .action-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    padding: 20px;
    border: 1px solid var(--border-color, #373a40);
    border-radius: 12px;
    background: var(--content-background-color, #25262b);
    cursor: pointer;
    text-align: left;
    transition: border-color 0.15s, background-color 0.15s;
  }

  .action-card:hover {
    border-color: var(--primary-color, #1185fe);
    background: var(--bg-hover, #373a40);
  }

  .action-icon {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--primary-color, #1185fe);
    margin-bottom: 4px;
  }

  .action-label {
    font-size: 1rem;
    font-weight: 600;
    color: var(--text-heading-color, #e4e6eb);
  }

  .action-desc {
    font-size: 0.8rem;
    color: var(--text-muted, #868e96);
  }

  /* Accounts list */
  #admin-accounts h2 {
    margin: 0 0 16px;
    font-size: 1.2rem;
    color: var(--text-heading-color, #e4e6eb);
  }

  #admin-accounts-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .admin-account-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    border: 1px solid var(--border-color, #373a40);
    border-radius: 8px;
    background: var(--content-background-color, #25262b);
    transition: background-color 0.15s;
  }

  .admin-account-row:hover {
    background: var(--bg-hover, #373a40);
  }

  .admin-account-info {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  .admin-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    object-fit: cover;
    border: 1px solid var(--border-color, #373a40);
    flex-shrink: 0;
  }

  .admin-avatar-placeholder {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--bg-hover, #373a40);
    flex-shrink: 0;
  }

  .admin-account-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .admin-account-name {
    font-size: 0.95rem;
    font-weight: 500;
    color: var(--text-heading-color, #e4e6eb);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .admin-account-handle {
    font-size: 0.8rem;
    color: var(--text-muted, #868e96);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .delete-btn {
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid var(--danger-color, #fa5252);
    background: transparent;
    color: var(--danger-color, #fa5252);
    cursor: pointer;
    font-size: 0.8rem;
    font-weight: 500;
    transition: background-color 0.15s, color 0.15s;
    flex-shrink: 0;
  }

  .delete-btn:hover {
    background: var(--danger-color, #fa5252);
    color: white;
  }

  .loading-text {
    color: var(--text-muted, #868e96);
    font-size: 0.9rem;
  }

  .error-text {
    color: var(--danger-color, #fa5252);
    font-size: 0.9rem;
  }

  @media screen and (max-width: 768px) {
    #admin-page {
      padding: 16px;
    }

    #admin-header {
      flex-direction: column;
      align-items: flex-start;
    }

    #admin-actions {
      grid-template-columns: 1fr;
    }
  }
</style>
