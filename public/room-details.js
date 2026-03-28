// Room Details Page JavaScript

async function loadRoomDetails() {
  const roomId = getUrlParam('id');

  if (!roomId) {
    document.getElementById('roomDetails').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <p class="empty-state-message">Room not found</p>
        <a class="link-primary" href="/listings">Back to listings →</a>
      </div>
    `;
    return;
  }

  const container = document.getElementById('roomDetails');
  showLoading(container);

  try {
    const room = await fetchRoom(roomId);

    if (!room) {
      clearLoading(container);
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">❌</div>
          <p class="empty-state-message">Room not found</p>
          <a class="link-primary" href="/listings">Back to listings →</a>
        </div>
      `;
      return;
    }

    clearLoading(container);

    const details = renderRoom(room, 'details');
    container.appendChild(details);

    const descSection = document.createElement('div');
    descSection.className = 'room-description';
    descSection.innerHTML = `
      <h2>About this room</h2>
      <p>${room.description}</p>
    `;
    container.appendChild(descSection);

    const mapContainer = document.getElementById('mapContainer');
    mapContainer.innerHTML = `
      <iframe class="map-embed" src="${room.mapEmbed}" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    `;

    document.title = `${room.title} - Kampala Room Rental`;

    loadRelatedRooms(room);
  } catch (error) {
    clearLoading(container);
    showMessage('Error loading room details', 'error');
  }
}

async function loadRelatedRooms(currentRoom) {
  try {
    const rooms = await fetchRooms({ location: currentRoom.location });
    const container = document.getElementById('relatedRooms');

    const relatedRooms = rooms
      .filter(r => r.id !== currentRoom.id)
      .slice(0, 3);

    if (relatedRooms.length === 0) {
      container.innerHTML = `
        <div class="empty-state empty-state-fullcol">
          <p class="empty-state-message">No other rooms in this location</p>
        </div>
      `;
      return;
    }

    relatedRooms.forEach(room => {
      const roomElement = renderRoom(room, 'card');
      container.appendChild(roomElement);
    });
  } catch (error) {
    console.error('Error loading related rooms:', error);
  }
}

document.addEventListener('DOMContentLoaded', function() {
  updateNavigation();
  loadRoomDetails();
});
