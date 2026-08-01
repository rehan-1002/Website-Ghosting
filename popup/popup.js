/**
 * Website Ghosting - Popup Controller
 * Manages extension state and user threshold configuration.
 */

document.addEventListener('DOMContentLoaded', () => {
  const DEFAULT_CONFIG = {
    enabled: true,
    phase1Sec: 10,
    phase2Sec: 25
  };

  const enableToggle = document.getElementById('enableToggle');
  const toggleDescription = document.getElementById('toggleDescription');
  const statusBadge = document.getElementById('statusBadge');

  const phase1Slider = document.getElementById('phase1Slider');
  const phase1Input = document.getElementById('phase1Input');
  const phase1Badge = document.getElementById('phase1Badge');

  const phase2Slider = document.getElementById('phase2Slider');
  const phase2Input = document.getElementById('phase2Input');
  const phase2Badge = document.getElementById('phase2Badge');

  const saveBtn = document.getElementById('saveBtn');
  const toastMessage = document.getElementById('toastMessage');

  // Load existing settings
  chrome.storage.local.get(DEFAULT_CONFIG, (items) => {
    updateUI(items);
  });

  function updateUI(config) {
    enableToggle.checked = config.enabled;
    updateStatusBadge(config.enabled);

    phase1Slider.value = config.phase1Sec;
    phase1Input.value = config.phase1Sec;
    phase1Badge.textContent = `${config.phase1Sec}s`;

    phase2Slider.value = config.phase2Sec;
    phase2Input.value = config.phase2Sec;
    phase2Badge.textContent = `${config.phase2Sec}s`;
  }

  function updateStatusBadge(enabled) {
    if (enabled) {
      statusBadge.textContent = 'Active';
      statusBadge.classList.remove('disabled');
      toggleDescription.textContent = 'Deterrent active on social sites';
    } else {
      statusBadge.textContent = 'Disabled';
      statusBadge.classList.add('disabled');
      toggleDescription.textContent = 'Deterrent paused';
    }
  }

  // Toggle Switch Event
  enableToggle.addEventListener('change', () => {
    updateStatusBadge(enableToggle.checked);
    autoSave();
  });

  // Phase 1 Bindings
  phase1Slider.addEventListener('input', () => {
    const val = parseInt(phase1Slider.value, 10);
    phase1Input.value = val;
    phase1Badge.textContent = `${val}s`;

    // Ensure Phase 2 stays above Phase 1
    if (parseInt(phase2Input.value, 10) <= val) {
      const newP2 = val + 5;
      phase2Slider.value = newP2;
      phase2Input.value = newP2;
      phase2Badge.textContent = `${newP2}s`;
    }
    autoSave();
  });

  phase1Input.addEventListener('change', () => {
    let val = Math.max(1, parseInt(phase1Input.value, 10) || 10);
    phase1Input.value = val;
    phase1Slider.value = Math.min(val, 60);
    phase1Badge.textContent = `${val}s`;

    if (parseInt(phase2Input.value, 10) <= val) {
      const newP2 = val + 5;
      phase2Slider.value = newP2;
      phase2Input.value = newP2;
      phase2Badge.textContent = `${newP2}s`;
    }
    autoSave();
  });

  // Phase 2 Bindings
  phase2Slider.addEventListener('input', () => {
    let val = parseInt(phase2Slider.value, 10);
    const p1Val = parseInt(phase1Input.value, 10);
    
    if (val <= p1Val) {
      val = p1Val + 1;
      phase2Slider.value = val;
    }

    phase2Input.value = val;
    phase2Badge.textContent = `${val}s`;
    autoSave();
  });

  phase2Input.addEventListener('change', () => {
    const p1Val = parseInt(phase1Input.value, 10);
    let val = Math.max(p1Val + 1, parseInt(phase2Input.value, 10) || (p1Val + 5));
    
    phase2Input.value = val;
    phase2Slider.value = Math.min(val, 120);
    phase2Badge.textContent = `${val}s`;
    autoSave();
  });

  // Save Settings Function
  function saveSettings() {
    const settings = {
      enabled: enableToggle.checked,
      phase1Sec: parseInt(phase1Input.value, 10),
      phase2Sec: parseInt(phase2Input.value, 10)
    };

    chrome.storage.local.set(settings, () => {
      showToast();
    });
  }

  let saveTimeout = null;
  function autoSave() {
    if (saveTimeout) clearTimeout(saveTimeout);
    saveTimeout = setTimeout(saveSettings, 300);
  }

  saveBtn.addEventListener('click', () => {
    saveSettings();
  });

  function showToast() {
    toastMessage.classList.remove('hidden');
    setTimeout(() => {
      toastMessage.classList.add('hidden');
    }, 1500);
  }
});
