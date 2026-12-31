// URL Web App Apps Script. Gunakan URL dasar yang berakhir dengan /exec.
// const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyfZ_QzyxqxlxetglJGVaDafyKM16X-eCLJmQQuy_BZ0__IoC7UOd8ga8s3GER3porz/exec';
const APPS_SCRIPT_URL = 'https://white-bush-f143.byby77721.workers.dev/';

const statusElement = document.getElementById('meeting-status');
const linksElement = document.getElementById('meeting-links');

function renderMeetingLinks(result) {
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
  linksElement.replaceChildren();
  links.forEach(function (item, index) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'join-button';
    button.textContent = item.buttonText || 'Link ' + (index + 1);
    if (item.onMeeting === true) {
      button.classList.add('is-disabled');
      button.disabled = true;
      button.setAttribute('aria-disabled', 'true');
      const badge = document.createElement('span');
      badge.className = 'meeting-badge';
      badge.textContent = 'On Meeting';
      button.appendChild(badge);
      button.title = 'Meeting sedang berlangsung';
    } else {
      button.addEventListener('click', function () {
        window.open(item.url, '_blank', 'noopener,noreferrer');
      });
    }
    linksElement.appendChild(button);
  });
}

function loadMeetingLinks() {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(APPS_SCRIPT_URL)) {
    statusElement.textContent = 'URL Apps Script harus berupa URL deployment yang berakhir dengan /exec.';
    return;
  }

  if (typeof fetch !== 'function' || typeof AbortController === 'undefined') {
    loadMeetingLinksJsonp().catch(function (error) {
      statusElement.textContent = 'Gagal menghubungi Apps Script: ' + error.message;
    });
    return;
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(function () { controller.abort(); }, 20000);
  fetch(APPS_SCRIPT_URL, {
    method: 'GET',
    mode: 'cors',
    credentials: 'omit',
    cache: 'no-store',
    signal: controller.signal
  })
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(renderMeetingLinks)
    .catch(function (error) {
      statusElement.textContent = 'Koneksi utama gagal; mencoba jalur alternatif...';
      loadMeetingLinksJsonp().catch(function (fallbackError) {
        statusElement.textContent = fallbackError.message === 'JSONP blocked'
          ? 'Browser memblokir koneksi ke Apps Script. Pastikan host halaman mengizinkan script dari script.google.com.'
          : error.name === 'AbortError'
            ? 'Koneksi ke Apps Script timeout. Periksa jaringan dan akses Web App.'
            : 'Apps Script: ' + fallbackError.message;
      });
    })
    .finally(function () { window.clearTimeout(timeout); });
}

function loadMeetingLinksJsonp() {
  return new Promise(function (resolve, reject) {
    const callbackName = 'meetingLinksFallback_' + Date.now();
    const request = document.createElement('script');
    let finished = false;
    const timeout = window.setTimeout(function () {
      finish();
      reject(new Error('JSONP timeout'));
    }, 15000);

    function finish() {
      if (finished) return;
      finished = true;
      window.clearTimeout(timeout);
      delete window[callbackName];
      request.remove();
    }

    window[callbackName] = function (result) {
      finish();
      if (result.error) {
        reject(new Error(result.error));
        return;
      }
      resolve(result);
      renderMeetingLinks(result);
    };
    request.onerror = function () {
      finish();
      reject(new Error('JSONP blocked'));
    };
    request.src = APPS_SCRIPT_URL + '?callback=' + encodeURIComponent(callbackName);
    document.head.appendChild(request);
  });
}

loadMeetingLinks();
