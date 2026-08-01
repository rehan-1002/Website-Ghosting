/**
 * Website Ghosting - Content Script
 * Deterring unproductive web browsing via progressive physical deterioration.
 */

(function () {
  'use me';

  // Configuration defaults
  const DEFAULT_CONFIG = {
    enabled: true,
    phase1Sec: 10,
    phase2Sec: 25,
  };

  let config = { ...DEFAULT_CONFIG };
  let elapsedSeconds = 0;
  let activeTimer = null;
  let currentPhase = 0; // 0 = normal, 1 = ghosting, 2 = abyss
  let mutationObserver = null;
  let lastUrl = location.href;

  // Track attached elements to prevent duplicate listener attachment
  const attachedElements = new WeakSet();

  // Interactive selectors specified in requirements
  const INTERACTIVE_SELECTORS = [
    'a',
    'button',
    'input[type="submit"]',
    'input[type="button"]',
    '[role="button"]',
    'yt-chip-cloud-chip-renderer', // YouTube chips
    'ytd-thumbnail',              // YouTube video thumbnails
    'tp-yt-paper-button',         // YouTube paper buttons
    'shreddit-post',              // Reddit post component
    '[data-testid="tweet"]',       // X/Twitter tweet
  ].join(', ');

  /**
   * Load stored settings & set up storage listener for live updates
   */
  function initSettings() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(DEFAULT_CONFIG, (stored) => {
        config = { ...DEFAULT_CONFIG, ...stored };
        if (config.enabled) {
          startTimer();
        } else {
          resetGhostingState();
        }
      });

      chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace === 'local') {
          for (let key in changes) {
            config[key] = changes[key].newValue;
          }
          if (!config.enabled) {
            resetGhostingState();
          } else {
            // Re-evaluate timers if thresholds changed
            checkPhaseThresholds();
          }
        }
      });
    } else {
      startTimer();
    }
  }

  /**
   * Timer control: increments active elapsed browsing time
   */
  function startTimer() {
    if (activeTimer) return;

    activeTimer = setInterval(() => {
      // Pause timer when document is hidden or window is out of focus
      if (document.hidden || !document.hasFocus()) {
        return;
      }

      if (!config.enabled) {
        return;
      }

      elapsedSeconds++;
      checkPhaseThresholds();
    }, 1000);
  }

  function stopTimer() {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
  }

  /**
   * Evaluates current elapsed time against phase thresholds
   */
  function checkPhaseThresholds() {
    if (!config.enabled) return;

    if (elapsedSeconds >= config.phase2Sec && currentPhase < 2) {
      triggerPhase2();
    } else if (elapsedSeconds >= config.phase1Sec && elapsedSeconds < config.phase2Sec && currentPhase < 1) {
      triggerPhase1();
    }
  }

  /**
   * Phase 1: Ghosting
   * - Rotates container, scales down, adds blur/grayscale
   * - Attaches cursor-evasion physics listeners to interactive elements
   */
  function triggerPhase1() {
    currentPhase = 1;
    document.body.classList.remove('ghosting-abyss');
    document.body.classList.add('ghosting-phase-1');

    showToast('👻 Phase 1: Page is ghosting... Interactive elements are escaping!');

    // Attach evasion listeners to existing elements
    attachEvasionToContainer(document.body);

    // Setup MutationObserver for dynamically added nodes (SPAs)
    setupMutationObserver();
  }

  /**
   * Phase 2: The Abyss
   * - Drops entire body off viewport with heavy blur and 100% grayscale
   * - Locks scroll and disables interactions
   */
  function triggerPhase2() {
    currentPhase = 2;
    document.body.classList.remove('ghosting-phase-1');
    document.body.classList.add('ghosting-abyss');
    
    document.documentElement.classList.add('ghosting-abyss-locked');
    document.body.classList.add('ghosting-abyss-locked');

    showToast('🌑 Phase 2: Page collapsed into The Abyss!');

    // Stop observing mutations since page is disabled
    if (mutationObserver) {
      mutationObserver.disconnect();
      mutationObserver = null;
    }
  }

  /**
   * Reset all ghosting effects and timers (used for disable or SPA navigation)
   */
  function resetGhostingState() {
    currentPhase = 0;
    elapsedSeconds = 0;

    if (document.body) {
      document.body.classList.remove('ghosting-phase-1', 'ghosting-abyss', 'ghosting-abyss-locked');
    }
    if (document.documentElement) {
      document.documentElement.classList.remove('ghosting-abyss-locked');
    }

    // Reset element evasion transforms
    const evadedElements = document.querySelectorAll('.ghost-evade');
    evadedElements.forEach((el) => {
      el.style.transform = '';
      el.classList.remove('ghost-evade');
    });

    if (mutationObserver) {
      mutationObserver.disconnect();
      mutationObserver = null;
    }

    const toast = document.getElementById('ghosting-status-toast');
    if (toast) {
      toast.remove();
    }
  }

  /**
   * Attach evasion listeners to interactive elements inside container
   */
  function attachEvasionToContainer(container) {
    if (!container || !container.querySelectorAll) return;

    // Check container itself
    if (container.matches && container.matches(INTERACTIVE_SELECTORS)) {
      bindEvadeListener(container);
    }

    // Check descendants
    const targets = container.querySelectorAll(INTERACTIVE_SELECTORS);
    targets.forEach((el) => bindEvadeListener(el));
  }

  /**
   * Binds mouseover dodge logic to an interactive element
   */
  function bindEvadeListener(element) {
    if (attachedElements.has(element)) return;

    attachedElements.add(element);

    element.addEventListener('mouseover', handleElementEvade, { passive: true });
  }

  /**
   * Evasion Math: Calculates a randomized vector (±150px range) to push element away from cursor
   */
  function handleElementEvade(event) {
    if (currentPhase !== 1 || !config.enabled) return;

    const element = event.currentTarget;
    element.classList.add('ghost-evade');

    // Get element center bounding rect
    const rect = element.getBoundingClientRect();
    const elemCenterX = rect.left + rect.width / 2;
    const elemCenterY = rect.top + rect.height / 2;

    // Calculate vector from cursor to element center
    let vecX = elemCenterX - event.clientX;
    let vecY = elemCenterY - event.clientY;

    // If cursor is directly on center, pick a random direction
    if (vecX === 0 && vecY === 0) {
      const randomAngle = Math.random() * Math.PI * 2;
      vecX = Math.cos(randomAngle);
      vecY = Math.sin(randomAngle);
    }

    // Normalize vector
    const length = Math.sqrt(vecX * vecX + vecY * vecY) || 1;
    const normX = vecX / length;
    const normY = vecY / length;

    // Displacement magnitude between 80px and 150px
    const minDistance = 80;
    const maxDistance = 150;
    const distance = minDistance + Math.random() * (maxDistance - minDistance);

    // Additional random perturbation angle (±30 degrees) to create unpredictable dodge trajectories
    const perturbation = (Math.random() - 0.5) * (Math.PI / 3);
    const finalX = (normX * Math.cos(perturbation) - normY * Math.sin(perturbation)) * distance;
    const finalY = (normX * Math.sin(perturbation) + normY * Math.cos(perturbation)) * distance;

    const randomRotation = (Math.random() - 0.5) * 30; // ±15deg rotation

    // Apply offset cumulative or direct
    element.style.transform = `translate(${Math.round(finalX)}px, ${Math.round(finalY)}px) rotate(${Math.round(randomRotation)}deg)`;
  }

  /**
   * Dynamic DOM Observer for modern SPA frameworks (React/Vue/WebComponents)
   */
  function setupMutationObserver() {
    if (mutationObserver) return;

    mutationObserver = new MutationObserver((mutations) => {
      if (currentPhase !== 1) return;

      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            attachEvasionToContainer(node);
          }
        }
      }
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  /**
   * SPA Navigation Handling
   * Detects URL path changes within single page apps (YouTube, Twitter, Reddit) and resets timers
   */
  function handleUrlChange() {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      resetGhostingState();
      startTimer();
    }
  }

  function setupSpaListeners() {
    // Intercept pushState and replaceState
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function (...args) {
      originalPushState.apply(this, args);
      handleUrlChange();
    };

    history.replaceState = function (...args) {
      originalReplaceState.apply(this, args);
      handleUrlChange();
    };

    window.addEventListener('popstate', handleUrlChange);

    // Fallback polling for DOM/framework based URL mutations
    setInterval(handleUrlChange, 1000);
  }

  /**
   * Displays temporary status toast
   */
  function showToast(message) {
    const existing = document.getElementById('ghosting-status-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'ghosting-status-toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      if (toast && toast.parentNode) {
        toast.remove();
      }
    }, 4000);
  }

  /**
   * Initialization entry point
   */
  function init() {
    setupSpaListeners();
    initSettings();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
