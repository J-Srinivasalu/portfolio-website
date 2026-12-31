(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js-ready');

  /* Theme Toggle */
  var themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
    });
  }

  /* Mobile Navigation Drawer */
  var menuToggle = document.getElementById('menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });

    var mobileLinks = mobileNav.querySelectorAll('a');
    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  /* Systems Architecture Tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.system-tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.system-panel'));

  function activateTab(targetTab) {
    var targetId = targetTab.getAttribute('aria-controls');
    tabs.forEach(function (tab) {
      var selected = tab === targetTab;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
    });
    panels.forEach(function (panel) {
      var active = panel.id === targetId;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  }

  if (tabs.length) {
    tabs.forEach(function (tab, index) {
      tab.setAttribute('tabindex', tab.classList.contains('is-active') ? '0' : '-1');
      tab.addEventListener('click', function () {
        activateTab(tab);
      });
      tab.addEventListener('keydown', function (event) {
        var nextIndex = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = tabs.length - 1;
        }
        if (nextIndex !== null) {
          event.preventDefault();
          tabs[nextIndex].focus();
          activateTab(tabs[nextIndex]);
        }
      });
    });
  }

  /* Copy Email Button */
  var copyBtn = document.getElementById('copy-email-btn');
  var copyStatus = document.getElementById('copy-status');
  var resetTimer = null;

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email') || '';
      var showCopied = function () {
        copyBtn.textContent = 'Copied';
        if (copyStatus) {
          copyStatus.textContent = 'Copied ' + email + ' to clipboard.';
        }
        if (resetTimer) {
          clearTimeout(resetTimer);
        }
        resetTimer = setTimeout(function () {
          copyBtn.textContent = 'Copy email';
          if (copyStatus) {
            copyStatus.textContent = '';
          }
        }, 2600);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showCopied).catch(function () {
          fallbackCopy(email, showCopied);
        });
      } else {
        fallbackCopy(email, showCopied);
      }
    });
  }

  function fallbackCopy(text, onDone) {
    try {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      onDone();
    } catch (e) {
      if (copyStatus) {
        copyStatus.textContent = text;
      }
    }
  }

  /* Scroll Reveal */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* Active Nav Highlight */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  var sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute('href'));
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = '#' + entry.target.id;
            navLinks.forEach(function (link) {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach(function (sec) {
      navObserver.observe(sec);
    });
  }
  /* Engineering Notes Modal */
  var noteDialog = document.getElementById('note-dialog');
  var noteDialogKicker = document.getElementById('note-dialog-kicker');
  var noteDialogTitle = document.getElementById('note-dialog-title');
  var noteDialogBody = document.getElementById('note-dialog-body');
  var noteCloseBtn = document.getElementById('note-dialog-close');
  var noteTriggers = document.querySelectorAll('.note-read-btn[data-note]');

  if (noteDialog && noteDialogTitle && noteDialogBody && noteTriggers.length) {
    var lastTrigger = null;

    noteTriggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var templateId = 'note-tpl-' + btn.getAttribute('data-note');
        var template = document.getElementById(templateId);
        if (!template) {
          return;
        }
        lastTrigger = btn;
        noteDialogKicker.textContent = btn.getAttribute('data-kicker') || 'Engineering Note';
        noteDialogTitle.textContent = btn.getAttribute('data-title') || '';
        noteDialogBody.innerHTML = '';
        noteDialogBody.appendChild(template.content.cloneNode(true));
        if (typeof noteDialog.showModal === 'function') {
          noteDialog.showModal();
        } else {
          noteDialog.setAttribute('open', '');
        }
        noteDialogBody.scrollTop = 0;
      });
    });

    function closeNoteDialog() {
      if (typeof noteDialog.close === 'function') {
        noteDialog.close();
      } else {
        noteDialog.removeAttribute('open');
      }
    }

    if (noteCloseBtn) {
      noteCloseBtn.addEventListener('click', closeNoteDialog);
    }

    noteDialog.addEventListener('click', function (event) {
      if (event.target === noteDialog) {
        closeNoteDialog();
      }
    });

    noteDialog.addEventListener('close', function () {
      if (lastTrigger) {
        lastTrigger.focus();
      }
    });
  }
})();
