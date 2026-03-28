// Listings Page JavaScript

async function loadRooms(filters = {}) {
  const container = document.getElementById('roomsList');
  showLoading(container);

  try {
    const rooms = await fetchRooms(filters);
    clearLoading(container);

    if (rooms.length === 0) {
      container.innerHTML = `
        <div class="empty-state empty-state-fullcol">
          <div class="empty-state-icon">🔍</div>
          <p class="empty-state-message">No rooms found matching your criteria</p>
          <a class="link-primary" href="/listings">View all rooms →</a>
        </div>
      `;
      return;
    }

    rooms.forEach(room => {
      const roomElement = renderRoom(room, 'card');
      container.appendChild(roomElement);
    });

    showMessage(`Found ${rooms.length} room(s)`, 'info');
  } catch (error) {
    clearLoading(container);
    showMessage('Error loading rooms', 'error');
  }
}

function bindListingForm() {
  const filterForm = document.getElementById('filterForm');
  if (!filterForm) return;

  filterForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const filters = {
      location: document.getElementById('locationInput').value,
      minPrice: document.getElementById('minPrice').value,
      maxPrice: document.getElementById('maxPrice').value
    };

    loadRooms(filters);

    const params = new URLSearchParams();
    if (filters.location) params.append('location', filters.location);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);

    window.history.pushState({}, '', `/listings?${params.toString()}`);
  });
}

// Setup on DOM ready
document.addEventListener('DOMContentLoaded', function() {
  updateNavigation();
  bindListingForm();

  const locationParam = getUrlParam('location');
  const minPriceParam = getUrlParam('minPrice');
  const maxPriceParam = getUrlParam('maxPrice');

  if (locationParam) document.getElementById('locationInput').value = locationParam;
  if (minPriceParam) document.getElementById('minPrice').value = minPriceParam;
  if (maxPriceParam) document.getElementById('maxPrice').value = maxPriceParam;

  loadRooms({
    location: locationParam,
    minPrice: minPriceParam,
    maxPrice: maxPriceParam
  });
});
