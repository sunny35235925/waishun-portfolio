(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Current year in footer
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Sticky header: transparent over the hero, dark once scrolled
  const header = $('#siteHeader');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ---------------------------------------------------------------------------
  // Slide-out drawer (navigation + search)
  // ---------------------------------------------------------------------------
  const siteShell = $('#siteShell');
  const drawer = $('#sideDrawer');
  const drawerOverlay = $('#drawerOverlay');
  const drawerClose = $('#drawerClose');
  const menuToggle = $('#menuToggle');
  const searchToggle = $('#searchToggle');
  const searchInput = $('#siteSearchInput');
  let drawerOpen = false;
  let lastDrawerTrigger = null;

  const openDrawer = (trigger, focusSearch) => {
    if (!drawer) return;
    lastDrawerTrigger = trigger || null;
    if (siteShell) siteShell.inert = true;
    drawer.classList.add('is-open');
    if (drawerOverlay) drawerOverlay.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
    [menuToggle, searchToggle].forEach((button) => {
      if (button) button.setAttribute('aria-expanded', 'true');
    });
    drawerOpen = true;
    window.setTimeout(() => {
      if (focusSearch && searchInput) searchInput.focus();
      else if (drawerClose) drawerClose.focus();
    }, 80);
  };

  const closeDrawer = (restoreFocus = true) => {
    if (!drawer || !drawerOpen) return;
    drawerOpen = false;
    if (siteShell) siteShell.inert = false;
    drawer.classList.remove('is-open');
    if (drawerOverlay) drawerOverlay.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
    [menuToggle, searchToggle].forEach((button) => {
      if (button) button.setAttribute('aria-expanded', 'false');
    });
    if (restoreFocus && lastDrawerTrigger) lastDrawerTrigger.focus({ preventScroll: true });
    drawer.setAttribute('aria-hidden', 'true');
    lastDrawerTrigger = null;
  };

  if (drawer) {
    if (menuToggle) menuToggle.addEventListener('click', () => openDrawer(menuToggle, false));
    if (searchToggle) searchToggle.addEventListener('click', () => openDrawer(searchToggle, true));
    if (drawerClose) drawerClose.addEventListener('click', () => closeDrawer());
    if (drawerOverlay) drawerOverlay.addEventListener('click', () => closeDrawer());

    // Close after choosing a navigation or contact link. The link's default
    // anchor behaviour still runs, so the page scrolls to the target section.
    drawer.addEventListener('click', (event) => {
      const link = event.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      closeDrawer();
      if (href.startsWith('#') && href.length > 1) {
        const targetId = href.slice(1);
        window.setTimeout(() => {
          const target = document.getElementById(targetId);
          if (!target) return;
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
          target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
        }, 0);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawerOpen) closeDrawer();
    });

    drawer.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab' || !drawerOpen) return;
      const focusable = $$('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])', drawer)
        .filter((el) => el.getClientRects().length > 0);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !drawer.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !drawer.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Reveal on scroll
  // ---------------------------------------------------------------------------
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  // ---------------------------------------------------------------------------
  // Active navigation link
  // ---------------------------------------------------------------------------
  const navLinks = $$('#primaryNav a[href^="#"]');
  const navSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && navSections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    navSections.forEach((section) => navObserver.observe(section));
  }

  // ---------------------------------------------------------------------------
  // Portfolio filters
  // ---------------------------------------------------------------------------
  const filterButtons = $$('.portfolio-filter');
  const portfolioItems = $$('.portfolio-item');
  const portfolioCount = $('#portfolioCount');

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      let shown = 0;
      portfolioItems.forEach((item) => {
        const categories = (item.dataset.category || '').split(/\s+/).filter(Boolean);
        const show = filter === 'all' || categories.includes(filter);
        if (!show) {
          item.hidden = true;
          return;
        }
        shown += 1;
        const wasHidden = item.hidden;
        item.hidden = false;
        if (wasHidden && typeof item.animate === 'function') {
          item.animate([
            { opacity: 0, transform: 'scale(0.985)' },
            { opacity: 1, transform: 'scale(1)' }
          ], { duration: 280, easing: 'ease-out' });
        }
      });
      if (portfolioCount) portfolioCount.textContent = '顯示 ' + shown + ' 個項目';
    });
  });

  // ---------------------------------------------------------------------------
  // Project detail dialog
  // ---------------------------------------------------------------------------
  const modal = $('#detailModal');
  const modalClose = $('#modalClose');
  const modalImage = $('#modalImage');
  const modalKicker = $('#modalKicker');
  const modalTitle = $('#modalTitle');
  const modalBody = $('#modalBody');
  const modalContent = modal ? $('.modal-content', modal) : null;
  let modalReturnFocus = null;

  const openModal = (trigger, returnFocusEl) => {
    if (!modal || !trigger) return;
    const template = document.getElementById('tpl-' + trigger.dataset.modal);
    if (!template) return;
    if (modalImage) {
      modalImage.src = trigger.dataset.image || '';
      modalImage.alt = trigger.dataset.imageAlt || '';
    }
    if (modalKicker) modalKicker.textContent = trigger.dataset.kicker || '';
    if (modalTitle) modalTitle.textContent = trigger.dataset.title || '';
    if (modalBody) modalBody.replaceChildren(template.content.cloneNode(true));
    if (modalContent) modalContent.scrollTop = 0;
    modalReturnFocus = returnFocusEl || trigger;
    document.body.classList.add('modal-open');
    if (typeof modal.showModal === 'function') {
      if (!modal.open) modal.showModal();
    } else {
      modal.setAttribute('open', '');
    }
  };

  const closeModal = () => {
    if (!modal) return;
    if (typeof modal.close === 'function' && modal.open) {
      modal.close();
    } else {
      modal.removeAttribute('open');
      document.body.classList.remove('modal-open');
      if (modalReturnFocus) {
        modalReturnFocus.focus({ preventScroll: true });
        modalReturnFocus = null;
      }
    }
  };

  // Scroll to a section or card while accounting for the fixed header and for
  // the small translateY used by cards that have not revealed yet. Without
  // this adjustment, a not-yet-revealed card would end up partly under the
  // header because its pre-reveal transform is included in the scroll target.
  const scrollToTarget = (target) => {
    if (!target) return;
    let revealOffset = 0;
    if (target.classList.contains('reveal') && !target.classList.contains('is-visible')) {
      const transform = window.getComputedStyle(target).transform;
      if (transform && transform !== 'none' && typeof DOMMatrixReadOnly !== 'undefined') {
        try {
          revealOffset = new DOMMatrixReadOnly(transform).m42 || 0;
        } catch (error) {
          revealOffset = 0;
        }
      }
    }
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - revealOffset - headerHeight;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  if (modal) {
    if (modalClose) modalClose.addEventListener('click', closeModal);

    modal.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      if (modalReturnFocus) {
        modalReturnFocus.focus({ preventScroll: true });
        modalReturnFocus = null;
      }
    });

    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        closeModal();
        return;
      }
      const jumpLink = event.target.closest('[data-close-modal]');
      if (!jumpLink) return;
      event.preventDefault();
      const targetId = jumpLink.dataset.scrollTarget;
      modalReturnFocus = null;
      closeModal();
      if (targetId) {
        window.setTimeout(() => {
          const target = document.getElementById(targetId);
          scrollToTarget(target);
        }, 70);
      }
    });
  }

  const portfolioGrid = $('#portfolioGrid');
  if (portfolioGrid) {
    portfolioGrid.addEventListener('click', (event) => {
      const item = event.target.closest('.portfolio-item');
      if (!item) return;
      openModal(item, item);
    });
  }

  $$('[data-open-modal]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const trigger = $('.portfolio-item[data-modal="' + link.dataset.openModal + '"]');
      if (!trigger) return;
      event.preventDefault();
      openModal(trigger, link);
    });
  });

  // ---------------------------------------------------------------------------
  // Site search (inside the drawer)
  // ---------------------------------------------------------------------------
  const searchForm = $('#siteSearchForm');
  const searchResults = $('#searchResults');
  const searchSectionTitles = {
    about: '關於我',
    expertise: '專業方向',
    project: '精選專題與作品',
    experience: '經歷',
    lab: '互動實驗室',
    skills: '技能細節',
    contact: '聯絡'
  };

  const searchIndex = [];
  if (searchResults) {
    const templateTexts = $$('template[id^="tpl-"]')
      .map((template) => (template.content ? template.content.textContent : ''))
      .join(' ');

    $$('main section[id]').forEach((section) => {
      const heading = $('h2', section);
      let text = section.textContent || '';
      if (section.id === 'project') text += ' ' + templateTexts;
      searchIndex.push({
        id: section.id,
        title: searchSectionTitles[section.id] || (heading ? heading.textContent.trim() : section.id),
        text: text.replace(/\s+/g, ' ').trim()
      });
    });
  }

  const renderSearchHint = (message) => {
    if (!searchResults) return;
    const paragraph = document.createElement('p');
    paragraph.className = 'search-hint';
    paragraph.textContent = message;
    searchResults.replaceChildren(paragraph);
  };

  const runSearch = () => {
    if (!searchResults || !searchInput) return;
    const query = searchInput.value.trim().toLowerCase();
    if (!query) {
      renderSearchHint('輸入關鍵字搜尋關於、專題、經歷、技能或聯絡資料。');
      return;
    }
    const terms = query.split(/\s+/).filter(Boolean);
    const matches = [];

    searchIndex.forEach((entry) => {
      const haystack = entry.text.toLowerCase();
      const title = entry.title.toLowerCase();
      const found = terms.every((term) => haystack.includes(term) || title.includes(term));
      if (!found) return;

      let position = -1;
      terms.forEach((term) => {
        const foundAt = haystack.indexOf(term);
        if (foundAt !== -1 && (position === -1 || foundAt < position)) position = foundAt;
      });

      let snippet;
      if (position === -1) {
        snippet = entry.text.slice(0, 110) + (entry.text.length > 110 ? '…' : '');
      } else {
        const start = Math.max(0, position - 26);
        const end = Math.min(entry.text.length, position + 82);
        snippet = (start > 0 ? '…' : '') + entry.text.slice(start, end).trim() + (end < entry.text.length ? '…' : '');
      }
      matches.push({ entry, snippet });
    });

    searchResults.replaceChildren();
    const shown = matches.slice(0, 5);
    if (!shown.length) {
      const empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.textContent = '找不到相關內容，試試「CCNA」、「WISDM」或「VLAN」。';
      searchResults.appendChild(empty);
      return;
    }

    shown.forEach(({ entry, snippet }) => {
      const link = document.createElement('a');
      link.className = 'search-result';
      link.href = '#' + entry.id;
      const title = document.createElement('strong');
      title.textContent = entry.title;
      const description = document.createElement('span');
      description.textContent = snippet;
      link.append(title, description);
      searchResults.appendChild(link);
    });
  };

  if (searchForm) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      runSearch();
    });
  }
  if (searchInput) {
    searchInput.addEventListener('input', runSearch);
  }

  // ---------------------------------------------------------------------------
  // Signal flow explorer
  // ---------------------------------------------------------------------------
  const flowData = {
    lighting: {
      steps: [
        { label: '燈光控台', desc: '編排 cue，輸出 DMX / Art-Net 控制訊號。' },
        { label: '訊號分配／解碼', desc: '把控制訊號分送到不同位置與燈具。' },
        { label: '燈具／舞台效果', desc: '依 cue 執行亮度、顏色、位置與動態效果。' }
      ],
      note: '重點：控制訊號要穩定、燈具地址設定要一致；現場要能快速判斷是訊號、電源還是器材問題。'
    },
    audio: {
      steps: [
        { label: '音源／咪高峰', desc: '輸入人聲、樂器或播放音樂。' },
        { label: '混音控台', desc: '平衡各聲軌、控制音量與現場混音。' },
        { label: '處理器', desc: 'EQ、動態處理、分音及系統保護。' },
        { label: '擴大機', desc: '把訊號放大並推動喇叭。' },
        { label: '喇叭', desc: '將電訊號轉成現場聽到的聲音。' }
      ],
      note: '重點：訊號電平要對、接線要清楚；出現雜音或無聲時，由來源、控台、處理器到擴音逐段排查。'
    },
    led: {
      steps: [
        { label: '播放器／媒體伺服器', desc: '輸出畫面內容及播放控制。' },
        { label: '視訊處理器', desc: '切換訊源、縮放及處理畫面。' },
        { label: 'LED 控制器／拼接處理', desc: '把畫面分配及映射到 LED 屏。' },
        { label: 'LED 屏', desc: '顯示影像、字幕與舞台視覺。' }
      ],
      note: '重點：解析度、刷新率、訊號格式要配合；現場要快速檢查訊源、處理器與屏體連接。'
    },
    power: {
      steps: [
        { label: '主電源', desc: '由場地提供的電源來源。' },
        { label: '配電箱／分路', desc: '把電力分配到不同迴路與器材。' },
        { label: '器材供電', desc: '按器材需求供電，避免過載。' },
        { label: '安全負載檢查', desc: '運作前後檢查負載、線材及接地。' }
      ],
      note: '重點：先計負載、再分配；現場要遵守安全要求，不能只看器材能否亮著。'
    }
  };

  const flowVisual = $('#flowVisual');
  const flowNote = $('#flowNote');
  const flowTabs = $$('.flow-tab');

  const renderFlow = (key) => {
    const data = flowData[key];
    if (!data || !flowVisual || !flowNote) return;
    flowVisual.innerHTML = data.steps.map((step, index) => (
      '<div class="flow-step">' +
        '<span class="step-idx">STEP 0' + (index + 1) + '</span>' +
        '<strong>' + step.label + '</strong>' +
        '<span>' + step.desc + '</span>' +
      '</div>'
    )).join('');
    flowNote.textContent = data.note;
    flowTabs.forEach((tab) => {
      const active = tab.dataset.flow === key;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
  };

  if (flowTabs.length && flowVisual) {
    flowTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => renderFlow(tab.dataset.flow));
      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const nextIndex = event.key === 'ArrowRight'
          ? (index + 1) % flowTabs.length
          : (index - 1 + flowTabs.length) % flowTabs.length;
        flowTabs[nextIndex].focus();
        renderFlow(flowTabs[nextIndex].dataset.flow);
      });
    });
    renderFlow('lighting');
  }

  // ---------------------------------------------------------------------------
  // CCNA quiz
  // ---------------------------------------------------------------------------
  const quizData = [
    {
      question: '同一個 VLAN 內的電腦可以互通，但不同 VLAN 的電腦不能互通。最可能缺少什麼？',
      options: ['VLAN 間路由（Inter-VLAN Routing）', 'DHCP Server', 'DNS Server', 'NAT'],
      answer: 0,
      explain: '不同 VLAN 屬於不同廣播網域，需要 Layer 3 路由（例如 Router-on-a-Stick 或 L3 Switch）才能互通。'
    },
    {
      question: '哪一種路由協定可以讓路由器自動學習網絡路徑？',
      options: ['VLAN', 'OSPF', 'NAT', 'ACL'],
      answer: 1,
      explain: 'OSPF 是動態路由協定，路由器會交換 link-state 資訊並自動計算路徑；VLAN、NAT、ACL 不是路由協定。'
    },
    {
      question: '要讓內部私有 IP 位址的電腦連上互聯網，通常需要哪一種功能？',
      options: ['NAT', 'EtherChannel', 'STP', 'OSPF'],
      answer: 0,
      explain: 'NAT（Network Address Translation）會把內部私有 IP 轉換成可路由的公用 IP，常用於讓內部網絡連上互聯網。'
    },
    {
      question: '在 Cisco 交換機上，哪條指令可以查看介面的連接狀態與速率？',
      options: ['show ip route', 'show interfaces status', 'show running-config', 'show vlan brief'],
      answer: 1,
      explain: 'show interfaces status 會列出每個介面的 status、VLAN、duplex、speed 等資訊，適合快速檢查連接狀態。'
    },
    {
      question: 'ACL（Access Control List）的主要用途是什麼？',
      options: ['控制允許或拒絕的網絡流量', '自動分配 IP 位址', '加密無線訊號', '備份路由器設定'],
      answer: 0,
      explain: 'ACL 用於定義 permit / deny 規則，控制進出介面或特定網絡的流量；它不負責 DHCP、無線加密或備份。'
    }
  ];

  const quizEls = {
    progress: $('#quizProgress'),
    score: $('#quizScore'),
    question: $('#quizQuestion'),
    options: $('#quizOptions'),
    feedback: $('#quizFeedback'),
    next: $('#quizNext'),
    reset: $('#quizReset')
  };

  if (quizEls.question && quizEls.options) {
    let current = 0;
    let score = 0;
    let answered = false;

    const updateScore = () => {
      quizEls.score.textContent = '得分 ' + score;
      quizEls.progress.textContent = '問題 ' + (current + 1) + ' / ' + quizData.length;
    };

    const renderQuestion = () => {
      answered = false;
      const item = quizData[current];
      updateScore();
      quizEls.question.textContent = item.question;
      quizEls.options.innerHTML = '';
      item.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'quiz-option';
        button.textContent = option;
        button.addEventListener('click', () => answerQuestion(index, button));
        quizEls.options.appendChild(button);
      });
      quizEls.feedback.hidden = true;
      quizEls.feedback.className = 'quiz-feedback';
      quizEls.next.hidden = true;
      quizEls.reset.hidden = true;
    };

    const answerQuestion = (selectedIndex, selectedButton) => {
      if (answered) return;
      answered = true;
      const item = quizData[current];
      const isCorrect = selectedIndex === item.answer;
      if (isCorrect) score += 1;

      const optionButtons = $$('.quiz-option', quizEls.options);
      optionButtons.forEach((button, index) => {
        button.disabled = true;
        if (index === item.answer) button.classList.add('correct');
        if (index === selectedIndex && !isCorrect) button.classList.add('wrong');
      });
      if (!isCorrect) selectedButton.classList.add('wrong');

      quizEls.score.textContent = '得分 ' + score;
      quizEls.feedback.hidden = false;
      quizEls.feedback.className = 'quiz-feedback ' + (isCorrect ? 'correct' : 'wrong');
      quizEls.feedback.textContent = (isCorrect ? '答對了！' : '差少少。') + ' ' + item.explain;

      if (current === quizData.length - 1) {
        quizEls.progress.textContent = '完成';
        quizEls.question.textContent = '完成！你答對了 ' + score + ' / ' + quizData.length + ' 題。';
        quizEls.next.hidden = true;
        quizEls.reset.hidden = false;
      } else {
        quizEls.next.hidden = false;
      }
    };

    quizEls.next.addEventListener('click', () => {
      if (current < quizData.length - 1) {
        current += 1;
        renderQuestion();
      }
    });

    quizEls.reset.addEventListener('click', () => {
      current = 0;
      score = 0;
      renderQuestion();
    });

    renderQuestion();
  }

  // ---------------------------------------------------------------------------
  // Copy email
  // ---------------------------------------------------------------------------
  const copyButton = $('#copyEmail');
  const copyStatus = $('#copyStatus');
  if (copyButton) {
    const email = 'sunny35235925@gmail.com';
    const showStatus = (message) => {
      if (!copyStatus) return;
      copyStatus.textContent = message;
      window.clearTimeout(showStatus.timer);
      showStatus.timer = window.setTimeout(() => { copyStatus.textContent = ''; }, 3000);
    };
    copyButton.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          const area = document.createElement('textarea');
          area.value = email;
          area.setAttribute('readonly', '');
          area.style.position = 'fixed';
          area.style.top = '-9999px';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          area.remove();
        }
        showStatus('已複製電郵：' + email);
      } catch (error) {
        showStatus('請手動複製：' + email);
      }
    });
  }
})();
