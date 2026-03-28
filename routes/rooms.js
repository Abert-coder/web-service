/**
 * Rooms Routes
 * Handles all room-related API endpoints
 */

const express = require('express');
const fs = require('fs');
const path = require('path');

// Import utilities
const { sanitizeObject, sanitizeString } = require('../middleware/sanitizer');
const { validateRoom } = require('../middleware/validator');

const router = express.Router();

// Path to rooms data file
const roomsFilePath = path.join(__dirname, '../data/rooms.json');

/**
 * Read rooms from JSON file
 * @returns {array} - Array of room objects
 */
const normalizeRoom = (room) => ({
  ...room,
  approved: room.approved !== undefined ? room.approved : true,
  reports: typeof room.reports === 'number' ? room.reports : 0
});

const readRooms = () => {
  try {
    const data = fs.readFileSync(roomsFilePath, 'utf8');
    const rooms = JSON.parse(data);
    if (!Array.isArray(rooms)) return [];
    return rooms.map(normalizeRoom);
  } catch (error) {
    console.error('Error reading rooms file:', error);
    return [];
  }
};

/**
 * Write rooms to JSON file
 * @param {array} rooms - Array of room objects to save
 * @returns {boolean} - Success status
 */
const writeRooms = (rooms) => {
  try {
    fs.writeFileSync(roomsFilePath, JSON.stringify(rooms, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing rooms file:', error);
    return false;
  }
};

/**
 * GET /api/rooms
 * Returns all rooms as JSON
 */
router.get('/', (req, res) => {
  try {
    const rooms = readRooms();
    
    // Support filtering by price range and location
    let filteredRooms = rooms;

    // Filter by min price
    if (req.query.minPrice) {
      const minPrice = parseInt(req.query.minPrice);
      if (!isNaN(minPrice)) {
        filteredRooms = filteredRooms.filter(room => room.price >= minPrice);
      }
    }

    // Filter by max price
    if (req.query.maxPrice) {
      const maxPrice = parseInt(req.query.maxPrice);
      if (!isNaN(maxPrice)) {
        filteredRooms = filteredRooms.filter(room => room.price <= maxPrice);
      }
    }

    // Filter by location (case-insensitive partial match)
    if (req.query.location) {
      const location = req.query.location.toLowerCase();
      filteredRooms = filteredRooms.filter(room => 
        room.location.toLowerCase().includes(location)
      );
    }

    // Only show approved rooms to public users
    if (req.query.admin !== '1') {
      filteredRooms = filteredRooms.filter(room => room.approved === true);
    }

    res.status(200).json({
      success: true,
      count: filteredRooms.length,
      data: filteredRooms
    });
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch rooms'
    });
  }
});

/**
 * GET /api/rooms/:id
 * Returns a single room by ID
 */
router.get('/:id', (req, res) => {
  try {
    const rooms = readRooms();
    const room = rooms.find(r => r.id === parseInt(req.params.id));

    if (!room) {
      return res.status(404).json({
        success: false,
        error: 'Room not found'
      });
    }

    res.status(200).json({
      success: true,
      data: room
    });
  } catch (error) {
    console.error('Error fetching room:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch room'
    });
  }
});

/**
 * PATCH /api/rooms/:id/approve
 * Approve a room listing
 */
router.patch('/:id/approve', (req, res) => {
  try {
    const rooms = readRooms();
    const roomIndex = rooms.findIndex(r => r.id === parseInt(req.params.id));

    if (roomIndex === -1) {
      return res.status(404).json({ success: false, error: 'Room not found' });
    }

    rooms[roomIndex].approved = true;

    if (!writeRooms(rooms)) {
      return res.status(500).json({ success: false, error: 'Failed to save room' });
    }

    res.status(200).json({ success: true, message: 'Room approved', data: rooms[roomIndex] });
  } catch (error) {
    console.error('Error approving room:', error);
    res.status(500).json({ success: false, error: 'Failed to approve room' });
  }
});

router.get('/approve', (req, res) => {
  const id = parseInt(req.query.id, 10);
  if (!id) {
    return res.status(400).json({ success: false, error: 'Missing room id in query' });
  }

  const rooms = readRooms();
  const roomIndex = rooms.findIndex(r => r.id === id);
  if (roomIndex === -1) {
    return res.status(404).json({ success: false, error: 'Room not found' });
  }

  rooms[roomIndex].approved = true;
  if (!writeRooms(rooms)) {
    return res.status(500).json({ success: false, error: 'Failed to save room' });
  }

  res.status(200).json({ success: true, message: 'Room approved via admin route', data: rooms[roomIndex] });
});

/**
 * POST /api/rooms/:id/report
 * Report a room listing and auto-hide if too many reports
 */
router.post('/:id/report', (req, res) => {
  try {
    const rooms = readRooms();
    const roomIndex = rooms.findIndex(r => r.id === parseInt(req.params.id));

    if (roomIndex === -1) {
      return res.status(404).json({ success: false, error: 'Room not found' });
    }

    rooms[roomIndex].reports = (rooms[roomIndex].reports || 0) + 1;

    if (rooms[roomIndex].reports >= 3) {
      rooms[roomIndex].approved = false;
    }

    if (!writeRooms(rooms)) {
      return res.status(500).json({ success: false, error: 'Failed to save report' });
    }

    res.status(200).json({
      success: true,
      message: 'Room reported',
      data: rooms[roomIndex]
    });
  } catch (error) {
    console.error('Error reporting room:', error);
    res.status(500).json({ success: false, error: 'Failed to report room' });
  }
});

/**
 * POST /api/rooms
 * Adds a new room
 * Body: { title, price, location, description, image, phone, whatsapp, amenities }
 */
router.post('/', (req, res) => {
  try {
    // Extract and sanitize input
    const roomData = {
      title: req.body.title,
      price: req.body.price,
      location: req.body.location,
      description: req.body.description,
      image: req.body.image,
      phone: req.body.phone,
      whatsapp: req.body.whatsapp || req.body.phone,
      amenities: req.body.amenities || [],
      approved: false,
      reports: 0
    };

    // Validate room data
    const validation = validateRoom(roomData);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        errors: validation.errors
      });
    }

    // Sanitize inputs
    const sanitizedData = sanitizeObject(roomData);

    // Read existing rooms
    const rooms = readRooms();

    // Generate new ID
    const newId = rooms.length > 0 ? Math.max(...rooms.map(r => r.id)) + 1 : 1;

    // Create new room object
    const newRoom = {
      id: newId,
      ...sanitizedData,
      mapEmbed: `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3989.7!2d32.5831!3d0.3151!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2z0JAuMDAw!5e0!3m2!1sen!2sug!4v${Date.now()}`
    };

    // Add new room to array
    rooms.push(newRoom);

    // Save to file
    if (!writeRooms(rooms)) {
      return res.status(500).json({
        success: false,
        error: 'Failed to save room'
      });
    }

    // Return success response
    res.status(201).json({
      success: true,
      message: 'Room added successfully',
      data: newRoom
    });
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create room'
    });
  }
});

module.exports = router;
