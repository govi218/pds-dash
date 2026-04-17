/**
 * Admin credentials store - shared state for admin mode
 * Credentials stored in sessionStorage (cleared on tab close)
 */

interface AdminCredentials {
  pdsUrl: string;
  token: string;
}

// Load from sessionStorage on module initialization
function loadCredentials(): AdminCredentials | null {
  const stored = sessionStorage.getItem('pds-admin-credentials');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  return null;
}

// Class-based store for shared reactive state (Svelte 5 pattern)
class AdminStore {
  credentials = $state<AdminCredentials | null>(loadCredentials());

  get isAdminMode(): boolean {
    return this.credentials !== null;
  }

  connect(pdsUrl: string, token: string): void {
    const creds = { pdsUrl, token };
    sessionStorage.setItem('pds-admin-credentials', JSON.stringify(creds));
    this.credentials = creds;
  }

  disconnect(): void {
    sessionStorage.removeItem('pds-admin-credentials');
    this.credentials = null;
  }

  getCredentials(): AdminCredentials | null {
    return this.credentials;
  }
}

// Singleton instance
const adminStore = new AdminStore();

// Export convenience functions that delegate to the store
function connect(pdsUrl: string, token: string): void {
  adminStore.connect(pdsUrl, token);
}

function disconnect(): void {
  adminStore.disconnect();
}

function getCredentials(): AdminCredentials | null {
  return adminStore.getCredentials();
}

// Export the store instance for reactive access
export { adminStore, connect, disconnect, getCredentials };
export type { AdminCredentials };
