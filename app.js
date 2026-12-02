const menuButton = document.querySelector('.nav-toggle');
const navigation = document.querySelector('#navigation');

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  navigation?.setAttribute('data-open', String(!isOpen));
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    navigation.setAttribute('data-open', 'false');
  });
});

document.querySelector('[data-year]').textContent = String(new Date().getFullYear());

async function showLatestRelease() {
  try {
    const response = await fetch('https://api.github.com/repos/REDKILLYTY/SharkGPT/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });
    if (!response.ok) return;

    const release = await response.json();
    const tag = release.tag_name;
    if (!tag) return;

    document.querySelectorAll('[data-version]').forEach((element) => {
      element.textContent = tag;
    });

    const releaseLink = document.querySelector('#release-page');
    if (release.html_url && releaseLink) releaseLink.href = release.html_url;

    const assets = Array.isArray(release.assets) ? release.assets : [];
    const update = assets.find((asset) => asset.name === 'SharkGPT-update-x64.zip');
    const manifest = assets.find((asset) => asset.name === 'SharkGPT-update.json');
    const updateLink = document.querySelector('#update-download');
    const manifestLink = document.querySelector('#manifest-download');
    if (update?.browser_download_url && updateLink) updateLink.href = update.browser_download_url;
    if (manifest?.browser_download_url && manifestLink) manifestLink.href = manifest.browser_download_url;

    const dateNode = document.querySelector('[data-release-date]');
    if (release.published_at && dateNode) {
      const date = new Date(release.published_at);
      dateNode.dateTime = date.toISOString();
      dateNode.textContent = 'publiée le ' + new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(date);
    }
  } catch {
    // Les liens de secours restent utilisables si GitHub n'est pas joignable.
  }
}

showLatestRelease();
