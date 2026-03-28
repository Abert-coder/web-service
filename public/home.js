// Homepage JavaScript

// Update navigation on page load
document.addEventListener('DOMContentLoaded', function() {
  updateNavigation();
  loadFeaturedRooms();
});

// Load featured rooms
async function loadFeaturedRooms() {
  const container = document.getElementById('featuredRooms');
  showLoading(container);

  try {
    const rooms = await fetchRooms();
    clearLoading(container);

    if (rooms.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🏠</div>
          <p class="empty-state-message">No rooms available yet</p>
        </div>
      `;
      return;
    }

    rooms.slice(0, 6).forEach(room => {
      const roomElement = renderRoom(room, 'card');
      container.appendChild(roomElement);
    });
  } catch (error) {
    clearLoading(container);
    showMessage('Error loading rooms', 'error');
  }
}

// Search form handling
const searchForm = document.getElementById('searchForm');
if (searchForm) {
  searchForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const filters = {
      location: document.getElementById('locationInput').value,
      minPrice: document.getElementById('minPrice').value,
      maxPrice: document.getElementById('maxPrice').value
    };

    const params = new URLSearchParams();
    if (filters.location) params.append('location', filters.location);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);

    window.location.href = `/listings?${params.toString()}`;
  });
}
