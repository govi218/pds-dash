/**
 * Admin API operations using direct fetch calls
 * Uses Bearer token authentication
 */

/**
 * Create an invite code
 * Requires admin auth (Bearer token)
 */
export async function adminCreateInviteCode(
  pdsUrl: string,
  token: string,
  useCount?: number
): Promise<{ code: string }> {
  const response = await fetch(`${pdsUrl}/xrpc/com.atproto.server.createInviteCode`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify({
      useCount: useCount ?? 1,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to create invite code: ${error}`);
  }

  return response.json();
}

/**
 * Create a new account
 * Requires invite code
 */
export async function adminCreateAccount(
  pdsUrl: string,
  options: {
    handle: string;
    email: string;
    password: string;
    inviteCode: string;
  }
): Promise<{ did: string; handle: string }> {
  const response = await fetch(`${pdsUrl}/xrpc/com.atproto.server.createAccount`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      handle: options.handle,
      email: options.email,
      password: options.password,
      inviteCode: options.inviteCode,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to create account: ${error}`);
  }

  return response.json();
}

/**
 * Delete an account
 * Requires admin auth (Bearer token)
 */
export async function adminDeleteAccount(
  pdsUrl: string,
  token: string,
  did: string
): Promise<void> {
  const response = await fetch(`${pdsUrl}/xrpc/com.atproto.admin.deleteAccount`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify({ did }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to delete account: ${error}`);
  }
}
