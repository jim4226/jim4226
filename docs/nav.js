/* Shared by all eight exhibits. Resolve everything from this script for file: and Pages. */
(() => {
  const pages = [
    {
      slug: 'h1', title: 'Humanoid walking', topic: 'Robotics · MuJoCo',
      question: 'Can H1 follow an unfamiliar walk?',
      prompt: 'Leave out a walker and compare scores.',
      repo: 'jim4226/tree/main/research/h1', portfolio: 'robotics#walk'
    },
    {
      slug: 'weight-hive', title: 'Weight Hive', topic: 'Model editing · AI',
      question: 'Who gains from a shared edit?',
      prompt: 'Compare Share and Specialize.',
      repo: 'weight-hive/tree/feat/specialist-availability', portfolio: 'code'
    },
    {
      slug: 'biomech-teleop', title: 'Biomech Teleop', topic: 'Sensor fusion · IMU',
      question: 'What if the camera cuts out?',
      prompt: 'Cut the video and track the knee angle.',
      repo: 'biomech-teleop/tree/feat/camera-return-evidence', portfolio: 'work/musculoskeletal#instrument'
    },
    {
      slug: 'bench', title: 'Bench', topic: 'Hardware · CAD',
      question: 'Which shell gets your vote?',
      prompt: 'Swap the two shells before voting.',
      repo: 'bench-eeg-camera-workbench/tree/fix/guard-stale-approvals', portfolio: 'code'
    },
    {
      slug: 'humanvector', title: 'HumanVector', topic: 'ECG · 12 leads',
      question: 'Do four clocks agree on one beat?',
      prompt: 'Highlight one phase of the heartbeat.',
      repo: 'humanvector-ecg-age-clocks/tree/feat/verify-ecg-inference', portfolio: 'work/humanvector'
    },
    {
      slug: 'atlas', title: 'Anatomy atlas', topic: '3D imaging · CT',
      question: 'Where does the aorta run?',
      prompt: 'Separate the ribs, then isolate the aorta.',
      repo: 'jim4226.github.io/tree/feat/research-claim-lens', portfolio: 'work/humanvector'
    },
    {
      slug: 'workspace-brain', title: 'Workspace Brain', topic: 'Handoffs · Claude Code',
      question: 'Why did both notes pass?',
      prompt: 'Compare both copies of ticket WH-85.',
      repo: 'claude-workspace-brain/tree/feat/parallel-handoff-review', portfolio: 'code'
    },
    {
      slug: 'csis', title: 'CSIS', topic: 'Agent memory · Boundary test',
      question: 'When does the counter wrap?',
      prompt: 'Add one item to a 16-bit count of 65,535.',
      repo: 'CSIS/tree/feat/batch-boundary-audit', portfolio: 'code'
    }
  ];
  const base = new URL('./', document.currentScript.src);
  const local = path => new URL(path, base).href;
  const poster = page => local('posters/' + page.slug + '.webp');
  const link = page => page.slug === 'bench' && location.hostname === 'jim4226.github.io'
    ? 'https://jim4226.github.io/bench-eeg-camera-workbench/'
    : local(page.slug + '/index.html');
  const number = n => String(n).padStart(2, '0');
  const current = pages.findIndex(page => location.pathname.split('/').includes(page.slug));
  if (current < 0) return;
  const here = pages[current];
  const next = pages[(current + 1) % pages.length];
  const gallery = local('index.html#' + here.slug);
  const portfolio = 'https://jaronm.com/' + here.portfolio;
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';

  if (!document.querySelector('link[rel~="icon"]')) {
    const icon = document.createElement('link');
    icon.rel = 'icon';
    icon.href = local('mark.svg');
    document.head.append(icon);
  }

  function icon(path) {
    return `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
      stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  }
  const arrow = icon('M3 10h14m-6-6 6 6-6 6');
  const external = icon('M4 16 16 4M5 4h11v11');
  const grid = icon('M3 3h5v5H3zM12 3h5v5h-5zM3 12h5v5H3zM12 12h5v5h-5z');
  const search = icon('M15 9a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-1.5 4.5L18 18');
  const cross = icon('M4 4l12 12M16 4 4 16');
  const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const keywords = pages.map(({slug, title, topic, question, prompt, repo}) =>
    normalize([slug, title, topic, question, prompt, repo.split('/')[0]].join(' ')).split(' '));

  class LabNav extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) this.setup();
      document.addEventListener('keydown', this.onShortcut);
    }
    disconnectedCallback() {
      document.removeEventListener('keydown', this.onShortcut);
      this.shadowRoot.querySelector('dialog').close();
    }
    setup() {
      const root = this.attachShadow({mode: 'open'});
      root.innerHTML = `
        <style>:host { display: block; height: 48px } nav { height: 48px; overflow: hidden }</style>
        <link rel="stylesheet" href="${local('navigator/switcher.css')}">
        <nav aria-label="Project navigation">
          <a class="brand" href="${gallery}" aria-label="JM. Jaron Mohammed, all experiments">
            <b>JM.</b><span>Jaron Mohammed</span>
          </a>
          <span class="divider"></span>
          <button class="switch" aria-haspopup="dialog" aria-controls="switcher" aria-expanded="false"
                  aria-keyshortcuts="Control+k Meta+k">
            ${grid} Experiments <span class="counter">${number(current + 1)}/${number(pages.length)}</span>
            <kbd aria-hidden="true">${shortcut}</kbd>
          </button>
          <span class="gap"></span>
          <a class="portfolio" href="${portfolio}">Portfolio ${external}</a>
          <a href="https://github.com/jim4226/${here.repo}">GitHub ${external}</a>
          <span class="divider"></span>
          <a class="next" href="${link(next)}" aria-label="Next ${next.title}">Next <span>${next.title}</span> ${arrow}</a>
        </nav>
        <dialog id="switcher" aria-label="Switch experiment">
          <header role="presentation">
            ${search}
            <input type="search" role="combobox" aria-label="Search experiments" aria-expanded="true"
                   aria-autocomplete="list" aria-controls="results" aria-describedby="help"
                   placeholder="Search experiments" spellcheck="false" autocomplete="off" enterkeyhint="go">
            <button class="close" aria-label="Close project menu"><kbd>Esc</kbd>${cross}</button>
          </header>
          <div class="choices">
            <div id="results" role="listbox" aria-label="Experiments">
              ${pages.map((page,i) => `
                <a id="${page.slug}" href="${link(page)}" role="option" tabindex="-1" aria-selected="false"
                   aria-label="${page.title}. ${page.prompt}" ${i === current ? 'aria-current="page"' : ''}>
                  <span class="number">${number(i + 1)}</span>
                  <img width="80" height="56" alt="">
                  <span class="details"><strong>${page.title}</strong><span>${page.prompt}</span></span>
                  ${i === current ? '<span class="here">Here</span>' : arrow}
                </a>`).join('')}
            </div>
            <button class="preview">
              <img width="1000" height="700" alt="">
              <span class="topic"></span>
              <strong></strong>
              <span class="prompt"></span>
            </button>
            <div class="empty" hidden>
              <strong>No matching experiments</strong>
              <button>Clear search</button>
            </div>
          </div>
          <footer role="presentation">
            <a href="${gallery}">${grid} Experiment index</a>
            <a href="${portfolio}">Portfolio ${external}</a>
            <span id="instructions" aria-hidden="true">
              <kbd>↑</kbd><kbd>↓</kbd> Select <kbd>↵</kbd> Open
            </span>
          </footer>
          <span class="sr" id="help">Use the up and down arrows to select, Enter to open and Escape to close.</span>
          <span class="sr" role="status"></span>
        </dialog>`;

      const get = selector => root.querySelector(selector);
      const dialog = get('dialog'), toggle = get('.switch'), input = get('input');
      const list = get('#results'), options = [...list.children], preview = get('.preview');
      const compact = matchMedia('(max-width: 700px), (max-height: 460px)');
      let selected, matches, restoreFocus, overflow;

      // The on-screen keyboard can shrink the visible area without resizing the page.
      const viewport = window.visualViewport;
      function fit() {
        if (!viewport || viewport.scale !== 1) return;
        dialog.style.setProperty('--visible-height', viewport.height + 'px');
        dialog.style.top = viewport.offsetTop + 'px';
        dialog.style.bottom = (innerHeight - viewport.height - viewport.offsetTop) + 'px';
      }
      const resize = new ResizeObserver(() => selected?.scrollIntoView({block: 'nearest'}));

      // Fetch only the visible frame on desktop. In the compact list, every row
      // uses its own frame. No images or clips are requested by a closed menu.
      function paint() {
        if (!dialog.open || !selected) return;
        if (compact.matches) {
          for (const option of matches) {
            const thumb = option.querySelector('img');
            if (!thumb.src) thumb.src = poster(pages[options.indexOf(option)]);
          }
          return;
        }
        const page = pages[options.indexOf(selected)];
        const image = get('.preview img');
        if (image.src !== poster(page)) image.src = poster(page);
        get('.topic').textContent = page.topic;
        get('.preview strong').textContent = page.question;
        get('.prompt').textContent = page.prompt;
        preview.setAttribute('aria-label', (page === here ? 'Return to ' : 'Open ') + page.title);
      }
      function select(option, scroll) {
        selected?.setAttribute('aria-selected', 'false');
        selected = option;
        if (!option) {
          input.removeAttribute('aria-activedescendant');
          return;
        }
        option.setAttribute('aria-selected', 'true');
        input.setAttribute('aria-activedescendant', option.id);
        paint();
        if (scroll) option.scrollIntoView({block: 'nearest'});
      }
      function filter() {
        const query = normalize(input.value);
        const terms = query.split(' ');
        matches = options.filter((option, i) => {
          // Match short terms at word starts so CT finds the atlas.
          const found = /^0?\d$/.test(query) ? query === '0' || i + 1 === Number(query)
            : terms.every(term => keywords[i].some(word =>
              term.length <= 2 ? word.startsWith(term) : word.includes(term)));
          option.hidden = !found;
          return found;
        });
        list.hidden = preview.hidden = !matches.length;
        get('.empty').hidden = !!matches.length;
        get('[role=status]').textContent = matches.length === 1 ? '1 experiment' : matches.length + ' experiments';
        select(query ? matches[0] : options[current], true);
      }
      function open(touch) {
        // Native close events are queued. Preserve the original scroll state if
        // the shortcut reopens the dialog before the previous close event runs.
        if (overflow === undefined) {
          restoreFocus = root.activeElement || document.activeElement;
          overflow = document.documentElement.style.overflow;
          document.documentElement.style.overflow = 'hidden';
        }
        input.value = '';
        // A tap should show the full list before the user asks for the keyboard.
        input.autofocus = !touch;
        get('.close').autofocus = touch;
        toggle.setAttribute('aria-expanded', 'true');
        fit();
        dialog.showModal();
        viewport?.addEventListener('resize', fit);
        viewport?.addEventListener('scroll', fit);
        resize.observe(list);
        compact.addEventListener('change', paint);
        filter();
      }
      this.onShortcut = event => {
        if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey ||
            event.key.toLowerCase() !== 'k' || event.defaultPrevented || event.isComposing) return;
        const target = event.composedPath()[0];
        if (!dialog.open && (target.isContentEditable || target.matches?.('textarea, input:not([type=range])')
            || document.querySelector('dialog[open]'))) return;
        event.preventDefault();
        if (event.repeat) return;
        if (dialog.open) dialog.close();
        else open(false);
      };
      toggle.addEventListener('click', event => {
        const touch = event.pointerType === 'touch' || (event.detail > 0 && matchMedia('(pointer: coarse)').matches);
        open(touch);
      });
      get('.close').addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener('close', () => {
        if (dialog.open || overflow === undefined) return;
        viewport?.removeEventListener('resize', fit);
        viewport?.removeEventListener('scroll', fit);
        resize.disconnect();
        compact.removeEventListener('change', paint);
        document.documentElement.style.overflow = overflow;
        overflow = undefined;
        toggle.setAttribute('aria-expanded', 'false');
        const previous = restoreFocus?.isConnected && restoreFocus !== document.body ? restoreFocus : toggle;
        previous.focus({preventScroll: true});
      });
      dialog.addEventListener('keydown', event => {
        if (event.isComposing) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          dialog.close();
        }
        if (event.target !== input) return;
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault();
          const step = event.key === 'ArrowUp' ? -1 : 1;
          if (matches.length) select(matches[(matches.indexOf(selected) + step + matches.length) % matches.length], true);
        } else if (event.key === 'Enter') {
          event.preventDefault();
          selected?.click();
        }
      });
      input.addEventListener('input', filter);
      get('.empty button').addEventListener('click', () => {
        input.value = '';
        filter();
        input.focus();
      });
      preview.addEventListener('click', () => selected?.click());
      for (const option of options) {
        option.addEventListener('pointermove', event => {
          if (event.pointerType === 'mouse' && option !== selected) select(option);
        });
      }
      // Returning to the experiment should keep its controls and playback intact.
      options[current].addEventListener('click', event => {
        if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
          event.preventDefault();
          dialog.close();
        }
      });
    }
  }
  customElements.define('lab-nav', LabNav);
})();
