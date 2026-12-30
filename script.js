/**
 * Hashani Birthday Website | JavaScript
 * ------------------------------------
 * Features:
 *  1. Edit names and birthday message
 *  2. Upload and browse photos
 *  3. Download a personalized standalone HTML file
 *  4. Birthday countdown
 *  5. Love-card flip and heart animations
 */

function initBirthday() {
  'use strict';

  // Convenient way to select elements by ID.
  const $ = (id) => document.getElementById(id);

  // Default birthday information.
  const defaults = {
    name: 'Sudu Manika',
    from: 'Malith ♡',
    message: 'My dearest Hashani, my Sudu Manika, you make my world brighter just by being in it. Your happiness means everything to me. I love you so much. ❤️',
    photos: [ "images/picture01.jpeg",
    "images/picture02.png"]
  };

  let data = { ...defaults };
  let currentPhotoIndex = 0;

  // Restore personalization embedded in a previously downloaded HTML file.
  try {
    const storedData = JSON.parse($('birthdayData').textContent);
    data = { ...data, ...storedData };
    if (!Array.isArray(data.photos)) data.photos = [];
  } catch (error) {
    data = { ...defaults };
  }

  function cleanText(value, maxLength, fallback) {
    if (typeof value !== 'string') return fallback;
    return value.trim().slice(0, maxLength) || fallback;
  }

  function showStatus(message) {
    $('editNote').textContent = message;
  }

  // ------------------------------------------------------------
  // 1. PERSONALIZATION: Names and love letter
  // ------------------------------------------------------------
  function populateEditor() {
    $('nameInput').value = data.name;
    $('fromInput').value = data.from;
    $('messageInput').value = data.message;
  }

  function readEditor() {
    data.name = cleanText($('nameInput').value, 40, defaults.name);
    data.from = cleanText($('fromInput').value, 45, defaults.from);
    data.message = cleanText($('messageInput').value, 1400, defaults.message);
  }

  function updateWebsite() {
    $('heroName').textContent = data.name + '!';
    $('fromName').textContent = data.from;
    $('specialMessage').textContent = data.message;
    showPhoto();
  }

  $('editForm').addEventListener('submit', (event) => {
    event.preventDefault();
    readEditor();
    updateWebsite();
    showStatus('Saved with love! 💕 Download your page to keep these changes.');
  });

  // ------------------------------------------------------------
  // 2. PHOTO GALLERY: Upload, remove and click through memories
  // ------------------------------------------------------------
  function showPhoto() {
    const hasPhotos = data.photos.length > 0;

    $('photoEmpty').classList.toggle('hide', hasPhotos);
    $('carousel').classList.toggle('active', hasPhotos);

    if (!hasPhotos) {
      $('photoImage').removeAttribute('src');
      $('photoCaption').textContent = 'Our story is just getting more beautiful 💖';
      return;
    }

    // Wrap the index around so Previous/Next never reaches an invalid photo.
    currentPhotoIndex = (
      (currentPhotoIndex % data.photos.length) + data.photos.length
    ) % data.photos.length;

    $('photoImage').src = data.photos[currentPhotoIndex];
    $('photoCaption').textContent =
      `Memory ${currentPhotoIndex + 1} of ${data.photos.length} 💞`;
  }

  $('previous').addEventListener('click', () => {
    currentPhotoIndex--;
    showPhoto();
  });

  $('next').addEventListener('click', () => {
    currentPhotoIndex++;
    showPhoto();
  });

  $('photosInput').addEventListener('change', async (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length === 0) return;

    const slotsAvailable = Math.max(0, 8 - data.photos.length);
    if (slotsAvailable === 0) {
      showStatus('Maximum 8 photos. Remove some to add new ones.');
      return;
    }

    showStatus('Adding your pictures... 💗');
    let addedCount = 0;

    for (const file of selectedFiles.slice(0, slotsAvailable)) {
      if (!file.type.startsWith('image/')) continue;

      if (file.size > 7 * 1024 * 1024) {
        showStatus('Please choose photos smaller than 7 MB each.');
        continue;
      }

      try {
        const imageData = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error('Photo could not be read'));
          reader.readAsDataURL(file);
        });

        if (typeof imageData === 'string' && imageData.startsWith('data:image/')) {
          data.photos.push(imageData);
          addedCount++;
        }
      } catch (error) {
        showStatus('One photo could not be added. Try another image.');
      }
    }

    currentPhotoIndex = 0;
    showPhoto();

    if (addedCount > 0) {
      showStatus(`${addedCount} photo(s) added 💖 Download the page to save them inside it.`);
    }
    event.target.value = '';
  });

  $('clearPhotos').addEventListener('click', () => {
    data.photos = [];
    currentPhotoIndex = 0;
    showPhoto();
    showStatus('Pictures removed from this version 💕');
  });

  // ------------------------------------------------------------
  // 3. DOWNLOAD: Embed images + styles + scripts into one HTML
  // ------------------------------------------------------------
  $('downloadBtn').addEventListener('click', () => {
    readEditor();
    updateWebsite();

    const downloadedPage = document.documentElement.cloneNode(true);
    downloadedPage.querySelectorAll('.heart').forEach((heart) => heart.remove());
    downloadedPage.querySelector('#customize').removeAttribute('open');

    // JSON inside the HTML stores all selected photos and edited text.
    const settingsElement = downloadedPage.querySelector('#birthdayData');
    settingsElement.textContent = JSON.stringify(data).replace(/</g, '\\u003c');

    // Make the downloaded file work even without style.css and script.js.
    const css = Array.from(document.styleSheets)
      .map((sheet) => {
        try {
          return Array.from(sheet.cssRules)
            .map((rule) => rule.cssText)
            .join('\n');
        } catch (error) {
          return '';
        }
      })
      .join('\n');

    const embeddedStyle = document.createElement('style');
    embeddedStyle.textContent = css;
    downloadedPage.querySelector('link[rel=stylesheet]')?.replaceWith(embeddedStyle);
    downloadedPage.querySelector('script[src]')?.remove();

    // Recreate the full program in the downloaded standalone page.
    const embeddedScript = document.createElement('script');
    embeddedScript.textContent = `(${initBirthday.toString()})();`;
    downloadedPage.querySelector('body').appendChild(embeddedScript);

    const file = new Blob(
      ['<!doctype html>\n' + downloadedPage.outerHTML],
      { type: 'text/html;charset=utf-8' }
    );

    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'Hashani_Birthday_With_Love_From_Malith.html';
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      URL.revokeObjectURL(link.href);
      link.remove();
    }, 1500);

    showStatus(`Website downloaded with ${data.photos.length} photos! 🎁`);
  });

  // ------------------------------------------------------------
  // 4. INTERACTIVE EFFECTS: Hearts, 3D flip and birthday gift
  // ------------------------------------------------------------
  $('letterBtn').addEventListener('click', () => {
    $('letter').scrollIntoView({ behavior: 'smooth' });
  });

  function rainHearts(amount) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    for (let i = 0; i < amount; i++) {
      const heart = document.createElement('span');
      heart.className = 'heart';
      heart.textContent = ['💗', '💕', '✨', '🌷'][Math.floor(Math.random() * 4)];
      heart.style.left = Math.random() * 100 + 'vw';
      heart.style.fontSize = 15 + Math.random() * 25 + 'px';
      heart.style.animationDuration = 3 + Math.random() * 4 + 's';
      heart.style.animationDelay = Math.random() * 0.8 + 's';
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 8500);
    }
  }

  $('heartsBtn').addEventListener('click', () => rainHearts(30));

  $('flipCard').addEventListener('click', () => {
    const card = $('flipCard');
    const isFlipped = card.classList.toggle('flipped');
    card.setAttribute('aria-pressed', String(isFlipped));
    if (isFlipped) rainHearts(20);
  });

  $('giftBtn').addEventListener('click', () => {
    $('giftPanel').classList.add('show');
    rainHearts(55);
  });

  // ------------------------------------------------------------
  // 5. COUNTDOWN: December 31 in the visitor's local timezone
  // ------------------------------------------------------------
  function updateCountdown() {
    const now = new Date();
    const year = now.getFullYear();
    let birthday = new Date(year, 11, 31);

    const nextJanuary = new Date(year + 1, 0, 1);
    if (now >= nextJanuary) birthday = new Date(year + 1, 11, 31);

    if (now >= new Date(year, 11, 31) && now < nextJanuary) {
      $('countText').textContent = "It's your birthday, Sudu Manika! 🥳";
      ['days', 'hours', 'minutes', 'seconds'].forEach((id) => {
        $(id).textContent = '00';
      });
      return;
    }

    let remaining = Math.max(0, birthday - now);
    const days = Math.floor(remaining / 86400000);
    remaining %= 86400000;
    const hours = Math.floor(remaining / 3600000);
    remaining %= 3600000;
    const minutes = Math.floor(remaining / 60000);
    remaining %= 60000;
    const seconds = Math.floor(remaining / 1000);

    const numbers = { days, hours, minutes, seconds };
    Object.entries(numbers).forEach(([id, value]) => {
      $(id).textContent = String(value).padStart(2, '0');
    });
  }

  // Initialize everything once on page load.
  populateEditor();
  updateWebsite();
  updateCountdown();
  setInterval(updateCountdown, 1000);
}

initBirthday();
