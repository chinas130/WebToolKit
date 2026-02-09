<script>
  import { fade } from 'svelte/transition';
  import JsonYamlTool from './tools/JsonYamlTool.svelte';
  import Base64Tool from './tools/Base64Tool.svelte';
  import HashTool from './tools/HashTool.svelte';
  import UrlTool from './tools/UrlTool.svelte';
  import JwtTool from './tools/JwtTool.svelte';
  import RegexTool from './tools/RegexTool.svelte';
  import ColorTool from './tools/ColorTool.svelte';
  import LayoutTool from './tools/LayoutTool.svelte';
  import CSSTools from './tools/CSSTools.svelte';
  import HtmlTool from './tools/HtmlTool.svelte';
  import WebUtilsTool from './tools/WebUtilsTool.svelte';

  const tabs = [
    { id: 'jsonyaml', label: 'JSON ↔ YAML', icon: '🔄', component: JsonYamlTool },
    { id: 'base64', label: 'Base64', icon: '📝', component: Base64Tool },
    { id: 'hash', label: 'Hash Generator', icon: '#️⃣', component: HashTool },
    { id: 'url', label: 'URL Encoder', icon: '🔗', component: UrlTool },
    { id: 'jwt', label: 'JWT Decoder', icon: '🔑', component: JwtTool },
    { id: 'regex', label: 'Regex Tester', icon: '🎯', component: RegexTool },
    { id: 'color', label: 'Color Converter', icon: '🎨', component: ColorTool },
    { id: 'layout', label: 'Layout Generator', icon: '📐', component: LayoutTool },
    { id: 'css', label: 'CSS Tools', icon: '💻', component: CSSTools },
    { id: 'html', label: 'HTML Tools', icon: '🌐', component: HtmlTool },
    { id: 'webutils', label: 'Web Utils', icon: '🛠️', component: WebUtilsTool }
  ];

  let activeTab = 'jsonyaml';

  $: activeConfig = tabs.find((tab) => tab.id === activeTab);
</script>

<div class="app-container">
  <h1 class="app-title">🛠 Web ToolKit</h1>

  <nav class="tabs-container">
    {#each tabs as { id, label, icon }}
      <button
        class={`tab-button ${activeTab === id ? 'active' : ''}`}
        on:click={() => (activeTab = id)}
        type="button"
      >
        <span class="tab-icon">{icon}</span>
        {label}
      </button>
    {/each}
  </nav>

  {#key activeTab}
    <div class="tool-wrapper" in:fade={{ duration: 200 }} out:fade={{ duration: 150 }}>
      {#if activeConfig}
        <svelte:component this={activeConfig.component} />
      {/if}
    </div>
  {/key}
</div>
