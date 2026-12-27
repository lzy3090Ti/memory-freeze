const root = document.documentElement;
const themeButton = document.querySelector('#theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');
const header = document.querySelector('#site-header');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

function storedTheme() {
  try {
    return localStorage.getItem('memory-freeze-theme');
  } catch {
    return null;
  }
}

function resolvedTheme() {
  if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') {
    return root.dataset.theme;
  }
  return prefersDark.matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  root.dataset.theme = theme;
  themeColor?.setAttribute('content', theme === 'dark' ? '#0a0b0d' : '#f6f8fb');
  if (themeButton) {
    const next = theme === 'dark' ? '浅色' : '深色';
    themeButton.setAttribute('aria-label', `切换到${next}模式`);
    themeButton.title = `切换到${next}模式`;
  }
}

const savedTheme = storedTheme();
applyTheme(savedTheme || (prefersDark.matches ? 'dark' : 'light'));

themeButton?.addEventListener('click', () => {
  const next = resolvedTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try {
    localStorage.setItem('memory-freeze-theme', next);
  } catch {
    // Theme still changes when storage is unavailable.
  }
});

prefersDark.addEventListener?.('change', event => {
  if (!storedTheme()) applyTheme(event.matches ? 'dark' : 'light');
});

function syncHeader() {
  header?.classList.toggle('is-scrolled', window.scrollY > 24);
}

syncHeader();
window.addEventListener('scroll', syncHeader, { passive: true });

const modeCopy = {
  preview: {
    label: '3D 预览',
    copy: '单指环绕，双指平移、缩放和扭转。双击进入跟随手机姿态的沉浸回忆。',
  },
  ar: {
    label: 'AR 空间',
    copy: '不依赖 Google Play AR 服务。在本地建立单目空间，看到可放置平面后轻触摆放。',
  },
  library: {
    label: '离线回忆库',
    copy: '生成的场景保存在本机，断网后也能重新打开。再次双击即可回到自由预览。',
  },
};

const tabs = [...document.querySelectorAll('[role="tab"]')];
const modeImages = [...document.querySelectorAll('.mode-image')];
const modeLabel = document.querySelector('#mode-label');
const modeCopyNode = document.querySelector('#mode-copy');
const modePhone = document.querySelector('.mode-phone');

function selectMode(tab, focus = false) {
  const mode = tab.id.replace('tab-', '');
  tabs.forEach(item => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
  });

  modeImages.forEach(image => {
    const active = image.id === `panel-${mode}`;
    image.hidden = !active;
    image.classList.toggle('is-active', active);
  });

  const content = modeCopy[mode];
  if (content && modeLabel && modeCopyNode) {
    modeLabel.textContent = content.label;
    modeCopyNode.textContent = content.copy;
  }

  if (modePhone) {
    modePhone.style.animation = 'none';
    requestAnimationFrame(() => {
      modePhone.style.animation = '';
    });
  }

  if (focus) tab.focus();
}

tabs.forEach(tab => {
  tab.addEventListener('click', () => selectMode(tab));
  tab.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const current = tabs.indexOf(tab);
    let next = current;
    if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
    if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    selectMode(tabs[next], true);
  });
});

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

const nasPassword = '2027';
const nasToast = document.querySelector('#nas-toast');
let toastTimer = 0;

function showNasToast(message) {
  if (!nasToast) return;
  clearTimeout(toastTimer);
  nasToast.textContent = message;
  nasToast.classList.add('is-visible');
  toastTimer = window.setTimeout(() => {
    nasToast.classList.remove('is-visible');
  }, 3600);
}

async function copyNasPassword() {
  try {
    await navigator.clipboard.writeText(nasPassword);
    return true;
  } catch {
    const field = document.createElement('textarea');
    field.value = nasPassword;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    field.remove();
    return copied;
  }
}

document.querySelectorAll('.nas-download').forEach(link => {
  link.addEventListener('click', async () => {
    const copied = await copyNasPassword();
    showNasToast(copied ? '密码 2027 已复制，正在打开 NAS 最新版' : 'NAS 分享密码：2027');
  });
});

document.querySelectorAll('[data-copy-password]').forEach(button => {
  button.addEventListener('click', async () => {
    const copied = await copyNasPassword();
    button.textContent = copied ? '已复制' : '密码 2027';
    showNasToast(copied ? 'NAS 分享密码已复制' : 'NAS 分享密码：2027');
    window.setTimeout(() => {
      button.textContent = '复制密码';
    }, 1800);
  });
});
