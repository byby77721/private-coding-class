// Ganti dengan URL Web App Apps Script setelah deployment.
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyB3w5Mnb_4eEHOLhXPnxvNqdeRp4ETfuptxLcxuReKSocP7Sr_2zgYwuuIDHKbqxXI/exec';

const statusElement = document.getElementById('meeting-status');
const linksElement = document.getElementById('meeting-links');

function loadMeetingLinks() {
  if (APPS_SCRIPT_URL.indexOf('GANTI_DENGAN_') === 0) {
    statusElement.textContent = 'URL Apps Script belum dikonfigurasi.';
    return;
  }

  const callbackName = 'handleMeetingLinks_' + Date.now();
  const script = document.createElement('script');
  const timeout = window.setTimeout(function () {
    cleanup();
    statusElement.textContent = 'API tidak merespons. Periksa URL Web App, deployment versi terbaru, dan izin aksesnya.';
  }, 15000);

  function cleanup() {
    window.clearTimeout(timeout);
    delete window[callbackName];
    script.remove();
  }

  window[callbackName] = function (result) {
    cleanup();
    if (result.error) {
      statusElement.textContent = 'Apps Script: ' + result.error;
      return;
    }

    const links = Array.isArray(result.links) ? result.links : [];
    if (links.length === 0) {
      statusElement.textContent = 'Belum ada meeting yang aktif.';
      return;
    }

    statusElement.textContent = '';
    links.forEach(function (item, index) {
      const button = document.createElement('a');
      button.className = 'join-button';
      button.href = item.url;
      button.target = '_blank';
      button.rel = 'noopener noreferrer';
      button.textContent = item.buttonText || 'Link ' + (index + 1);
      linksElement.appendChild(button);
    });
  };

  script.onerror = function () {
    cleanup();
    statusElement.textContent = 'Tidak dapat menghubungi Apps Script. Periksa URL deployment dan izin akses Web App.';
  };
  script.src = APPS_SCRIPT_URL + '?callback=' + encodeURIComponent(callbackName);
  document.head.appendChild(script);
}

loadMeetingLinks();
