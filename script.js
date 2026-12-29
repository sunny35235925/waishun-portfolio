(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Current year in footer
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Header + mobile nav
  const header = $('#siteHeader');
  const navToggle = $('#navToggle');
  const nav = $('#primaryNav');

  const closeNav = () => {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    $$('a', nav).forEach((link) => link.addEventListener('click', closeNav));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });
    document.addEventListener('click', (event) => {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav();
    });
  }

  // Reveal on scroll
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  // Active navigation link
  const navLinks = $$('#primaryNav a[href^="#"]').filter((a) => !a.classList.contains('nav-cta'));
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

  // --- Signal flow explorer ---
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

  // --- CCNA quiz ---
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

  // --- Copy email ---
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
