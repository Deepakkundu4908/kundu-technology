// Global scripts for Kundu Technology

document.addEventListener('DOMContentLoaded', function() {
  // Search functionality
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(search, 300));
  }

  // Carousel for featured items
  initCarousels();

  // Notifications
  initNotifications();

  // Form validation
  initForms();

  // PWA service worker (for offline library access)
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js');
  }
});

function search(query) {
  // Implement search logic (client-side filter or API call)
  console.log('Searching for:', query);
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function initCarousels() {
  // Bootstrap carousel or custom
  const carousels = document.querySelectorAll('.carousel');
  carousels.forEach(carousel => {
    new bootstrap.Carousel(carousel, {
      interval: 5000,
      wrap: true
    });
  });
}

function initNotifications() {
  // Toast notifications
  if (window.flashMessages) {
    window.flashMessages.forEach(msg => {
      showToast(msg.type, msg.message);
    });
  }
}

function showToast(type, message) {
  // Bootstrap toast
  const toast = document.createElement('div');
  toast.className = `toast align-items-center text-white bg-${type === 'success' ? 'success' : 'danger'} border-0`;
  toast.setAttribute('role', 'alert');
  toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>
  `;
  document.body.appendChild(toast);
  const bsToast = new bootstrap.Toast(toast);
  bsToast.show();
}

function initForms() {
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      // Client-side validation
      if (!validateForm(form)) {
        e.preventDefault();
      }
    });
  });
}

function validateForm(form) {
  let valid = true;
  const inputs = form.querySelectorAll('input[required], textarea[required]');
  inputs.forEach(input => {
    if (!input.value.trim()) {
      showFieldError(input, 'This field is required');
      valid = false;
    } else {
      clearFieldError(input);
    }
  });
  return valid;
}

function showFieldError(input, message) {
  let error = input.parentNode.querySelector('.invalid-feedback');
  if (!error) {
    error = document.createElement('div');
    error.className = 'invalid-feedback';
    input.parentNode.appendChild(error);
  }
  error.textContent = message;
  input.classList.add('is-invalid');
}

function clearFieldError(input) {
  const error = input.parentNode.querySelector('.invalid-feedback');
  if (error) error.remove();
  input.classList.remove('is-invalid');
}

// Download counter
function incrementDownload(resourceId) {
  fetch(`/library/download/${resourceId}`, { method: 'POST' })
    .then(() => {
      // Trigger download
      window.location.href = `/library/download/${resourceId}`;
    });
}

