/**
 * Kampala Room Rental Platform - Main JavaScript
 * Handles dynamic rendering, API calls, and UI interactions
 */

// ============= CONFIGURATION =============

const API_BASE = '/api';

// ============= UTILITY FUNCTIONS =============

/**
 * Fetch rooms from API
 * @param {object} filters - Filter options { minPrice, maxPrice, location }
 * @returns {array} - Array of room objects
 */
async function fetchRooms(filters = {}) {
  try {
    let url = `${API_BASE}/rooms`;
    const params = new URLSearchParams();

    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.location) params.append('location', filters.location);

    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch rooms');

    const result = await response.json();
    return result.data || [];
  } catch (error) {
    console.error('Error fetching rooms:', error);
    return [];
  }
}

/**
 * Fetch a single room by ID
 * @param {number} id - Room ID
 * @returns {object} - Room object or null
 */
async function fetchRoom(id) {
  try {
    const response = await fetch(`${API_BASE}/rooms/${id}`);
    if (!response.ok) throw new Error('Room not found');

    const result = await response.json();
    return result.data || null;
  } catch (error) {
    console.error('Error fetching room:', error);
    return null;
  }
}

/**
 * Create a new room
 * @param {object} roomData - Room data to submit
 * @returns {object} - Response from API
 */
async function createRoom(roomData) {
  try {
    const response = await fetch(`${API_BASE}/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(roomData)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Failed to create room');
    }

    return { success: true, data: result.data };
  } catch (error) {
    console.error('Error creating room:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Format currency for display
 * @param {number} amount - Amount in UGX
 * @returns {string} - Formatted currency string
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-UG', {
    style: 'currency',
    currency: 'UGX',
    minimumFractionDigits: 0
  }).format(amount);
}

/**
 * Get URL parameter value
 * @param {string} param - Parameter name
 * @returns {string} - Parameter value or empty string
 */
function getUrlParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param) || '';
}

/**
 * Show message/alert
 * @param {string} message - Message text
 * @param {string} type - 'success', 'error', 'info'
 * @param {HTMLElement} container - Container element (optional)
 */
function showMessage(message, type = 'info', container = null) {
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type}`;
  alertDiv.textContent = message;

  const target = container || document.body;
  target.prepend(alertDiv);

  // Auto remove after 5 seconds
  setTimeout(() => alertDiv.remove(), 5000);
}

/**
 * Show loading spinner
 * @param {HTMLElement} container - Container to show spinner in
 */
function showLoading(container) {
  container.innerHTML = '<div class="spinner"></div>';
}

/**
 * Clear loading spinner
 * @param {HTMLElement} container - Container to clear
 */
function clearLoading(container) {
  const spinner = container.querySelector('.spinner');
  if (spinner) spinner.remove();
}

// ============= ROOM RENDERING FUNCTION =============

/**
 * Core room rendering function - Can be modified to change UI
 * @param {object} room - Room object
 * @param {string} layout - 'card' or 'details'
 * @returns {HTMLElement} - Rendered room element
 */
function renderRoom(room, layout = 'card') {
  if (layout === 'card') {
    return renderRoomCard(room);
  } else if (layout === 'details') {
    return renderRoomDetails(room);
  }
}

/**
 * Render room as card (for listings)
 * @param {object} room - Room object
 * @returns {HTMLElement}
 */
function renderRoomCard(room) {
  const card = document.createElement('div');
  card.className = 'room-card';
  card.onclick = () => {
    window.location.href = `/room-details?id=${room.id}`;
  };

  const amenitiesBadges = room.amenities
    ? room.amenities.slice(0, 2).map(a => `<span class="amenity-badge">${a}</span>`).join('')
    : '';

  const img = document.createElement('img');
  img.src = room.image;
  img.alt = room.title;
  img.className = 'room-card-image';
  img.addEventListener('error', () => {
    img.src = 'https://via.placeholder.com/300x200?text=Room+Image';
  });

  const body = document.createElement('div');
  body.className = 'room-card-body';

  const title = document.createElement('h3');
  title.className = 'room-card-title';
  title.textContent = room.title;

  const price = document.createElement('div');
  price.className = 'room-card-price';
  price.textContent = formatCurrency(room.price);

  const location = document.createElement('div');
  location.className = 'room-card-location';
  location.textContent = room.location;

  const amenities = document.createElement('div');
  amenities.className = 'room-card-amenities';
  amenities.innerHTML = amenitiesBadges;

  const status = document.createElement('div');
  status.className = 'room-card-status';
  if (room.approved) {
    if (room.reports > 0) {
      status.textContent = `Under review - ${room.reports} report(s)`;
      status.classList.add('status-warning');
    } else {
      status.textContent = 'Verified landlord';
      status.classList.add('status-verified');
    }
  } else {
    status.textContent = 'Pending approval';
    status.classList.add('status-pending');
  }

  const buttonGroup = document.createElement('div');
  buttonGroup.className = 'room-card-buttons';

  const viewButton = document.createElement('button');
  viewButton.className = 'btn-primary';
  viewButton.textContent = 'View Details';
  viewButton.addEventListener('click', (e) => {
    e.stopPropagation();
    window.location.href = `/room-details?id=${room.id}`;
  });

  const contactButton = document.createElement('button');
  contactButton.className = 'btn-secondary';
  contactButton.textContent = 'Contact';
  contactButton.addEventListener('click', (e) => {
    e.stopPropagation();
    requireLoginForContact(room.phone, room.title);
  });

  const reportButton = document.createElement('button');
  reportButton.className = 'btn-report';
  reportButton.textContent = 'Report';
  reportButton.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (!isLoggedIn()) {
      const currentUrl = encodeURIComponent(window.location.href);
      window.location.href = `/login?returnUrl=${currentUrl}`;
      return;
    }

    const updatedRoom = await reportRoom(room.id);

    if (updatedRoom) {
      if (!updatedRoom.approved) {
        card.remove();
      } else {
        status.textContent = updatedRoom.reports > 0
          ? `Under review - ${updatedRoom.reports} report(s)`
          : 'Verified landlord';
        status.className = 'room-card-status';
        if (updatedRoom.approved) status.classList.add(updatedRoom.reports > 0 ? 'status-warning' : 'status-verified');
      }
    }
  });

  buttonGroup.appendChild(viewButton);
  buttonGroup.appendChild(contactButton);
  buttonGroup.appendChild(reportButton);

  body.appendChild(title);
  body.appendChild(status);
  body.appendChild(price);
  body.appendChild(location);
  body.appendChild(amenities);
  body.appendChild(buttonGroup);

  card.appendChild(img);
  card.appendChild(body);

  return card;
}

/**
 * Render room details page
 * @param {object} room - Room object
 * @returns {HTMLElement}
 */
function renderRoomDetails(room) {
  const container = document.createElement('div');
  container.className = 'room-details';

  const amenitiesHTML = room.amenities
    ? room.amenities.map(a => `<li>${a}</li>`).join('')
    : '';

  const isVerified = room.approved && Number(room.reports) === 0;
  const isUnderReview = room.approved && Number(room.reports) > 0;

  container.innerHTML = `
    <div class="room-images">
      <img src="${room.image}" alt="${room.title}" class="room-main-image" id="mainImage">
      <div class="room-thumbnails" id="thumbnails"></div>
    </div>

    <div class="room-info">
      <h1 class="room-info-title">${room.title}</h1>
      <div class="room-info-status ${isVerified ? 'status-verified' : isUnderReview ? 'status-warning' : 'status-pending'}">
        ${isVerified ? 'Verified landlord' : isUnderReview ? `Under review (${room.reports} reports)` : 'Pending approval'}
      </div>
      <div class="room-info-price">${formatCurrency(room.price)}</div>
      <div class="room-info-location">${room.location}</div>

      <div class="contact-buttons">
        <button class="btn-contact btn-call">Call Landlord</button>
        <button class="btn-contact btn-whatsapp">WhatsApp</button>
      </div>

      <div class="report-area">
        <button id="btnReportRoom" class="btn-report">Report Listing</button>
      </div>

      <div class="room-amenities-list">
        <h3>Amenities</h3>
        <ul class="amenities-list">
          ${amenitiesHTML}
        </ul>
      </div>
    </div>
  `;

  const mainImage = container.querySelector('#mainImage');
  if (mainImage) {
    mainImage.addEventListener('error', () => {
      mainImage.src = 'https://via.placeholder.com/600x400?text=Room+Image';
    });
  }

  const callButton = container.querySelector('.btn-call');
  const whatsappButton = container.querySelector('.btn-whatsapp');

  if (callButton) {
    callButton.addEventListener('click', () => {
      requireLoginForContact(room.phone, room.title, 'call');
    });
  }

  if (whatsappButton) {
    whatsappButton.addEventListener('click', () => {
      requireLoginForContact(room.phone, room.title, 'whatsapp');
    });
  }

  const reportButton = container.querySelector('#btnReportRoom');
  if (reportButton) {
    reportButton.addEventListener('click', async () => {
      if (!isLoggedIn()) {
        const currentUrl = encodeURIComponent(window.location.href);
        window.location.href = `/login?returnUrl=${currentUrl}`;
        return;
      }

      const updatedRoom = await reportRoom(room.id);
      if (updatedRoom) {
        if (!updatedRoom.approved) {
          showMessage('This room is temporarily hidden pending review.', 'info');
          window.location.href = '/listings';
        } else {
          document.querySelector('.room-info-status').textContent =
            updatedRoom.reports > 0
              ? `Under review (${updatedRoom.reports} reports)`
              : 'Verified landlord';
        }
      }
    });
  }

  return container;
}

/**
 * Contact landlord via WhatsApp
 * @param {string} phone - WhatsApp number (international format)
 * @param {string} roomTitle - Title of the room
 */
function contactWhatsapp(phone, roomTitle) {
  const message = `Hi! I'm interested in renting: ${roomTitle}. Could you provide more details?`;
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodedMessage}`;
  window.open(whatsappUrl, '_blank');
}

/**
 * Make a call to landlord
 * @param {string} phone - Phone number
 */
function makeCall(phone) {
  window.open(`tel:${phone}`);
}

/**
 * Generic contact landlord function
 * @param {string} phone - Phone number
 * @param {string} roomTitle - Title of the room
 */
function contactLandlord(phone, roomTitle) {
  contactWhatsapp(phone, roomTitle);
}

/**
 * Report a room listing to the platform
 * @param {number} roomId - ID of the room to report
 * @returns {object|null} - Updated room object or null on error
 */
async function reportRoom(roomId) {
  try {
    const response = await fetch(`/api/rooms/${roomId}/report`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error || 'Failed to report room');
    }

    showMessage('Thank you. The listing has been reported and is under review.', 'success');

    if (!result.data.approved) {
      showMessage('This listing has been hidden pending moderation.', 'info');
    }

    return result.data;
  } catch (error) {
    console.error('Report error:', error);
    showMessage(error.message || 'Unable to submit report at this time.', 'error');
    return null;
  }
}

/**
 * Require login before allowing contact
 * @param {string} phone - Phone number
 * @param {string} roomTitle - Title of the room
 * @param {string} method - Contact method ('call', 'whatsapp', or undefined for generic)
 */
function requireLoginForContact(phone, roomTitle, method = 'whatsapp') {
  const user = getCurrentUser();

  if (!user) {
    // Not logged in, redirect to login with return URL
    const currentUrl = encodeURIComponent(window.location.href);
    window.location.href = `/login?returnUrl=${currentUrl}`;
    return;
  }

  // User is logged in, proceed with contact
  if (method === 'call') {
    makeCall(phone);
  } else {
    contactWhatsapp(phone, roomTitle);
  }
}

// ============= USER AUTHENTICATION =============

/**
 * Register a new user
 * @param {object} userData - User registration data
 * @returns {object} - Response from API
 */
async function registerUser(userData) {
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Registration failed');
    }

    return { success: true, user: result.user };
  } catch (error) {
    console.error('Registration error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Login user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {object} - Response from API
 */
async function loginUser(email, password) {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Login failed');
    }

    return { success: true, user: result.user };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Logout user
 * @returns {object} - Response from API
 */
async function logoutUser() {
  try {
    const response = await fetch('/api/auth/logout', {
      method: 'POST'
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Logout failed');
    }

    return { success: true };
  } catch (error) {
    console.error('Logout error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get current user from localStorage
 * @returns {object|null} - Current user or null
 */
function getCurrentUser() {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

/**
 * Check if user is logged in
 * @returns {boolean}
 */
function isLoggedIn() {
  return getCurrentUser() !== null;
}

/**
 * Check if user has specific role
 * @param {string} role - Role to check ('landlord' or 'tenant')
 * @returns {boolean}
 */
function hasRole(role) {
  const user = getCurrentUser();
  return user && user.role === role;
}

/**
 * Require authentication for protected routes
 * @param {string} requiredRole - Optional role requirement
 * @returns {boolean} - True if authenticated, false otherwise
 */
function requireAuth(requiredRole = null) {
  const user = getCurrentUser();

  if (!user) {
    // Not logged in, redirect to login
    window.location.href = '/login';
    return false;
  }

  if (requiredRole && user.role !== requiredRole) {
    // Wrong role, show error
    showMessage(`Access denied. This page requires ${requiredRole} access.`, 'error');
    return false;
  }

  return true;
}

/**
 * Update navigation based on login status
 */
function updateNavigation() {
  const user = getCurrentUser();
  const navLinks = document.querySelector('.nav-links');

  if (!navLinks) return;

  if (user) {
    // User is logged in
    navLinks.innerHTML = `
      <li><a href="/">Home</a></li>
      <li><a href="/listings">Browse Rooms</a></li>
      ${user.role === 'landlord' ? '<li><a href="/post-room">Post Room</a></li>' : ''}
      <li><a href="/profile">Profile</a></li>
      <li><button class="btn-logout" style="background: none; border: none; color: #ff6b6b; cursor: pointer; font-weight: bold;">Logout</button></li>
    `;

    const logoutBtn = navLinks.querySelector('.btn-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', logout);
    }
  } else {
    // User is not logged in
    navLinks.innerHTML = `
      <li><a href="/">Home</a></li>
      <li><a href="/listings">Browse Rooms</a></li>
      <li><a href="/login">Login</a></li>
    `;
  }
}

/**
 * Logout user
 */
async function logout() {
  try {
    await logoutUser();
    localStorage.removeItem('user');
    updateNavigation();
    window.location.href = '/';
  } catch (error) {
    console.error('Logout error:', error);
    // Force logout anyway
    localStorage.removeItem('user');
    updateNavigation();
    window.location.href = '/';
  }
}

function setAuthMessage(message, type = 'error') {
  const messageDiv = document.getElementById('authMessage');
  if (!messageDiv) return;

  messageDiv.className = `form-message ${type}`;
  messageDiv.textContent = message;
  messageDiv.style.display = 'block';
}

function clearAuthMessage() {
  const messageDiv = document.getElementById('authMessage');
  if (!messageDiv) return;

  messageDiv.textContent = '';
  messageDiv.style.display = 'none';
  messageDiv.className = 'form-message';
}

function setupAuthTab(tab) {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const formTitle = document.getElementById('formTitle');
  const tabButtons = document.querySelectorAll('.tab-btn');

  if (!loginForm || !registerForm || !formTitle || tabButtons.length === 0) return;

  tabButtons.forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.tab === tab) {
      btn.classList.add('active');
    }
  });

  if (tab === 'login') {
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    formTitle.textContent = '🔐 Login to Your Account';
  } else {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    formTitle.textContent = '📝 Create Your Account';
  }

  clearAuthMessage();
}

function initAuthPage() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const tabButtons = document.querySelectorAll('.tab-btn');

  if (!loginForm || !registerForm || tabButtons.length === 0) {
    return; // not on auth page
  }

  const user = getCurrentUser();
  if (user) {
    window.location.href = '/profile';
    return;
  }

  setupAuthTab('login');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', function() {
      setupAuthTab(this.dataset.tab);
    });
  });

  loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    clearAuthMessage();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    const submitBtn = this.querySelector('.btn-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '⏳ Logging in...';
    submitBtn.disabled = true;

    try {
      const result = await loginUser(email, password);
      if (!result.success) {
        setAuthMessage(`✗ ${result.error}`, 'error');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        return;
      }

      localStorage.setItem('user', JSON.stringify(result.user));
      setAuthMessage('✓ Login successful! Redirecting...', 'success');

      setTimeout(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const returnUrl = urlParams.get('returnUrl');
        window.location.href = returnUrl ? decodeURIComponent(returnUrl) : '/profile';
      }, 1000);

    } catch (error) {
      setAuthMessage(`✗ Error: ${error.message}`, 'error');
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });

  registerForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    clearAuthMessage();

    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const phone = document.getElementById('registerPhone').value.trim();
    const role = document.getElementById('registerRole').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;

    if (password !== confirmPassword) {
      setAuthMessage('✗ Passwords do not match', 'error');
      return;
    }

    if (password.length < 6) {
      setAuthMessage('✗ Password must be at least 6 characters', 'error');
      return;
    }

    const submitBtn = this.querySelector('.btn-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '⏳ Creating account...';
    submitBtn.disabled = true;

    try {
      const result = await registerUser({ name, email, phone, role, password });

      if (!result.success) {
        setAuthMessage(`✗ ${result.error}`, 'error');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        return;
      }

      setAuthMessage('✓ Account created successfully! You can now login.', 'success');
      this.reset();
      setTimeout(() => setupAuthTab('login'), 2000);

    } catch (error) {
      setAuthMessage(`✗ Error: ${error.message}`, 'error');
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });
}

document.addEventListener('DOMContentLoaded', initAuthPage);

// Export functions for use in other scripts
window.renderRoom = renderRoom;
window.fetchRooms = fetchRooms;
window.fetchRoom = fetchRoom;
window.createRoom = createRoom;
window.formatCurrency = formatCurrency;
window.getUrlParam = getUrlParam;
window.showMessage = showMessage;
window.showLoading = showLoading;
window.clearLoading = clearLoading;
window.contactWhatsapp = contactWhatsapp;
window.makeCall = makeCall;
window.contactLandlord = contactLandlord;
window.registerUser = registerUser;
window.loginUser = loginUser;
window.logoutUser = logoutUser;
window.getCurrentUser = getCurrentUser;
window.isLoggedIn = isLoggedIn;
window.hasRole = hasRole;
window.requireAuth = requireAuth;
window.updateNavigation = updateNavigation;
window.logout = logout;

/**
 * Profile Page Functions
 */

/**
 * Load and display user profile
 */
function loadProfile() {
  const container = document.getElementById('profileContent');

  // Check if user is logged in
  const user = getCurrentUser();
  if (!user) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔒</div>
        <p class="empty-state-message">You need to login to view your profile</p>
        <a href="/login" style="color: #ff6b6b; text-decoration: none; font-weight: bold;">Login Now →</a>
      </div>
    `;
    return;
  }

  // Display profile
  container.innerHTML = `
    <div style="max-width: 800px; margin: 0 auto;">
      <h1>👤 My Profile</h1>

      <!-- Profile Info -->
      <div style="background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); margin-bottom: 2rem;">
        <h2>Account Information</h2>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1rem;">
          <div>
            <strong>Name:</strong> ${user.name}
          </div>
          <div>
            <strong>Email:</strong> ${user.email}
          </div>
          <div>
            <strong>Phone:</strong> ${user.phone}
          </div>
          <div>
            <strong>Role:</strong> ${user.role === 'landlord' ? '🏠 Landlord' : '🏡 Tenant'}
          </div>
          <div>
            <strong>Member Since:</strong> ${new Date(user.createdAt).toLocaleDateString()}
          </div>
          <div>
            <strong>Status:</strong> ${user.verified ? '✅ Verified' : '⏳ Pending Verification'}
          </div>
        </div>
      </div>

      <!-- Role-specific content -->
      ${user.role === 'landlord' ? renderLandlordDashboard(user) : renderTenantDashboard(user)}
    </div>
  `;
}

/**
 * Render landlord dashboard
 * @param {object} user - User object
 * @returns {string} - HTML string
 */
function renderLandlordDashboard(user) {
  return `
    <div style="background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); margin-bottom: 2rem;">
      <h2>🏠 Landlord Dashboard</h2>
      <p>Manage your room listings and track inquiries</p>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-top: 1rem;">
        <a href="/post-room" class="btn-primary" style="text-decoration: none; text-align: center; padding: 1rem;">
          ➕ Post New Room
        </a>
        <button onclick="loadMyRooms()" class="btn-secondary" style="padding: 1rem;">
          📋 My Listings
        </button>
        <button onclick="loadInquiries()" class="btn-secondary" style="padding: 1rem;">
          💬 Inquiries
        </button>
      </div>

      <div id="landlordContent" style="margin-top: 2rem;">
        <p style="color: #666; text-align: center;">Click a button above to view your content</p>
      </div>
    </div>
  `;
}

/**
 * Render tenant dashboard
 * @param {object} user - User object
 * @returns {string} - HTML string
 */
function renderTenantDashboard(user) {
  return `
    <div style="background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); margin-bottom: 2rem;">
      <h2>🏡 Tenant Dashboard</h2>
      <p>Find and save rooms that interest you</p>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-top: 1rem;">
        <a href="/listings" class="btn-primary" style="text-decoration: none; text-align: center; padding: 1rem;">
          🔍 Browse Rooms
        </a>
        <button onclick="loadSavedRooms()" class="btn-secondary" style="padding: 1rem;">
          ❤️ Saved Rooms
        </button>
        <button onclick="loadMyInquiries()" class="btn-secondary" style="padding: 1rem;">
          💬 My Inquiries
        </button>
      </div>

      <div id="tenantContent" style="margin-top: 2rem;">
        <p style="color: #666; text-align: center;">Click a button above to view your content</p>
      </div>
    </div>
  `;
}

/**
 * Load landlord's rooms
 */
async function loadMyRooms() {
  const container = document.getElementById('landlordContent');
  container.innerHTML = '<div class="spinner"></div>';

  try {
    // In a real app, this would filter by landlord ID
    // For MVP, we'll show all rooms (since we don't track ownership)
    const rooms = await fetchRooms();

    if (rooms.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-state-icon">🏠</div>
          <p class="empty-state-message">You haven't posted any rooms yet</p>
          <a href="/post-room" style="color: #ff6b6b; text-decoration: none; font-weight: bold;">Post your first room →</a>
        </div>
      `;
    } else {
      container.innerHTML = '<h3>Your Room Listings</h3>';
      const grid = document.createElement('div');
      grid.className = 'rooms-grid';
      rooms.forEach(room => {
        const roomElement = renderRoom(room, 'card');
        grid.appendChild(roomElement);
      });

      container.appendChild(grid);
    }
  } catch (error) {
    container.innerHTML = '<p style="color: red;">Error loading your rooms</p>';
  }
}

/**
 * Load saved rooms (for tenants)
 */
function loadSavedRooms() {
  const container = document.getElementById('tenantContent');
  container.innerHTML = `
    <div class="empty-state">
      <div class="empty-state-icon">❤️</div>
      <p class="empty-state-message">No saved rooms yet</p>
      <p style="color: #666; font-size: 0.9rem;">Browse rooms and click the heart icon to save them</p>
      <a href="/listings" style="color: #ff6b6b; text-decoration: none; font-weight: bold;">Browse Rooms →</a>
    </div>
  `;
}

/**
 * Load inquiries (placeholder)
 */
function loadInquiries() {
  const container = document.getElementById('landlordContent');
  container.innerHTML = `
    <div class="empty-state">
      <div class="empty-state-icon">💬</div>
      <p class="empty-state-message">No inquiries yet</p>
      <p style="color: #666; font-size: 0.9rem;">When tenants contact you, their messages will appear here</p>
    </div>
  `;
}

/**
 * Load tenant inquiries (placeholder)
 */
function loadMyInquiries() {
  const container = document.getElementById('tenantContent');
  container.innerHTML = `
    <div class="empty-state">
      <div class="empty-state-icon">💬</div>
      <p class="empty-state-message">No inquiries sent yet</p>
      <p style="color: #666; font-size: 0.9rem;">Contact landlords to start conversations</p>
      <a href="/listings" style="color: #ff6b6b; text-decoration: none; font-weight: bold;">Find Rooms →</a>
    </div>
  `;
}

/**
 * Initialize profile page
 */
function initProfilePage() {
  updateNavigation();

  // Check authentication
  const user = getCurrentUser();
  if (!user) {
    // Not logged in, redirect to login
    window.location.href = '/login?returnUrl=' + encodeURIComponent(window.location.href);
    return;
  }

  loadProfile();
}

// Initialize page-specific functions
document.addEventListener('DOMContentLoaded', function() {
  // Profile page
  if (document.getElementById('profileContent')) {
    initProfilePage();
  }
});
