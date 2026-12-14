const draftStore = (() => {
  const key = 'deepnick-blog-data';
  const versionKey = 'deepnick-data-version';
  const published = window.DEEPNICK_DATA || null;
  const version = String(window.DEEPNICK_DATA_VERSION || '');

  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function readDraft() {
    try {
      const draft = JSON.parse(read(key));
      return draft && typeof draft === 'object' && !Array.isArray(draft) ? draft : null;
    } catch { return null; }
  }

  const initialDraft = readDraft();
  const synced = initialDraft && JSON.stringify(initialDraft) === JSON.stringify(published);
  const baseVersion = initialDraft && !synced ? read(versionKey) || '' : version;
  if (synced) {
    try { localStorage.removeItem(key); } catch {}
  }

  return {
    initial: synced ? published : initialDraft || published,
    isBasedOnOlderVersion() {
      const draft = readDraft();
      return Boolean(draft && published && read(versionKey) !== version
        && JSON.stringify(draft) !== JSON.stringify(published));
    },
    save(data) {
      try {
        localStorage.setItem(versionKey, baseVersion);
        localStorage.setItem(key, JSON.stringify(data));
        return true;
      } catch {
        alert('草稿保存失败，请检查浏览器存储空间。请先保留当前编辑内容。');
        return false;
      }
    },
    discard() {
      try {
        localStorage.removeItem(key);
        return true;
      } catch {
        alert('无法清除本地草稿，请检查浏览器存储设置。');
        return false;
      }
    },
  };
})();
