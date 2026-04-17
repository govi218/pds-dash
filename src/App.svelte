<script lang="ts">
  import PostComponent from "./lib/PostComponent.svelte";
  import AccountComponent from "./lib/AccountComponent.svelte";
  import InfiniteLoading from "svelte-infinite-loading";
  import { getNextPosts, Post, getAllMetadataFromPds } from "./lib/pdsfetch";
  import { Config } from "../config";
  import { router } from "./lib/router.svelte";

  // Admin components
  import AdminButton from "./lib/admin/AdminButton.svelte";
  import AdminConnectModal from "./lib/admin/AdminConnectModal.svelte";
  import AdminPage from "./lib/admin/AdminPage.svelte";

  const accountsPromise = getAllMetadataFromPds();
  import { onMount } from "svelte";

  let posts = $state<Post[]>([]);

  // Connect modal (shown from dashboard)
  let showConnectModal = $state(false);

  let hue: number = 1;
  const cycleColors = async () => {
    while (true) {
      hue += 1;
      if (hue > 360) {
        hue = 0;
      }
      document.documentElement.style.setProperty("--primary-h", hue.toString());
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  }
  let clickCounter = 0;
  const carameldansenfusion = async () => {
    clickCounter++;
    if (clickCounter >= 10) {
      clickCounter = 0;
      cycleColors();
    }
  };

  onMount(() => {
    // Fetch initial posts
    getNextPosts().then((initialPosts) => {
      posts = initialPosts;
    });
  });
  // Infinite loading function
  const onInfinite = ({
    detail: { loaded, complete },
  }: {
    detail: { loaded: () => void; complete: () => void };
  }) => {
    getNextPosts().then((newPosts) => {
      console.log("Loading next posts...");
      if (newPosts.length > 0) {
        posts = [...posts, ...newPosts];
        loaded();
      } else {
        complete();
      }
    });
  };

  function handleConnectSuccess() {
    showConnectModal = false;
    router.navigate('admin');
  }
</script>

{#if router.route === 'admin'}
  <AdminPage />
{:else}
  <main>
    <div id="Content">
      {#await accountsPromise}
        <p>Loading...</p>
      {:then accountsData}
        <div id="Account">
          <div id="HeaderRow">
            <h1 onclick={carameldansenfusion} id="Header">ATProto PDS</h1>
            <AdminButton onConnectClick={() => showConnectModal = true} />
          </div>
          <p>Home to {accountsData.length} accounts</p>

          <div id="accountsList">
            {#each accountsData as accountObject}
              <AccountComponent account={accountObject} />
            {/each}
          </div>
          <p>{@html Config.FOOTER_TEXT}</p>
        </div>
      {:catch error}
        <p>Error: {error.message}</p>
      {/await}

      <div id="Feed">
        <div id="spacer"></div>
        {#each posts as postObject}
          <PostComponent post={postObject as Post} />
        {/each}
          <InfiniteLoading on:infinite={onInfinite} distance={3000} />
        <div id="spacer"></div>
      </div>
    </div>
  </main>
{/if}

{#if showConnectModal}
  <AdminConnectModal onClose={handleConnectSuccess} />
{/if}

<style>
  #HeaderRow {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
  }
</style>
