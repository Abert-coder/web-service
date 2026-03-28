# Kampala Room Rental Platform - MVP

A full-stack room rental web application for Kampala, Uganda. Built with Node.js/Express backend and modern vanilla JavaScript frontend.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+) and npm
- A modern web browser

### Installation

1. **Navigate to project directory:**
```bash
cd "rent room"
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the server:**
```bash
npm start
```

4. **Open in browser:**
Navigate to `http://localhost:3000`

## � Docker Deployment

### Prerequisites
- Docker and Docker Compose installed

### Quick Docker Launch

1. **Build and start with Docker Compose:**
```bash
npm run docker:build
npm run docker:up
```

2. **Access the application:**
Navigate to `http://localhost:3000`

### Manual Docker Commands

```bash
# Build the image
docker-compose build

# Start the container
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the container
docker-compose down
```

### Production Deployment

The Docker setup includes:
- Production-optimized Node.js Alpine image
- Health checks for container monitoring
- Persistent data storage for rooms/users
- Automatic restarts on failure

## �📁 Project Structure

```
rent-room/
├── public/                 # Frontend (static files)
│   ├── index.html         # Homepage with search
│   ├── listings.html      # Browse all rooms
│   ├── room-details.html  # Single room details page
│   ├── post-room.html     # Form to add new room
│   ├── styles.css         # Main stylesheet
│   └── script.js          # Core JavaScript utilities
├── routes/
│   └── rooms.js           # Room API routes
├── middleware/
│   ├── sanitizer.js       # Input sanitization (XSS protection)
│   └── validator.js       # Input validation
├── data/
│   └── rooms.json         # Room data storage (MVP)
├── server.js              # Express server & middleware setup
├── package.json           # Dependencies
└── README.md              # This file
```

## 🎯 Features

### Homepage (`/`)
- Search by location and price range
- View featured rooms
- Quick navigation to listings
- Call-to-action for room posting

### Listings Page (`/listings`)
- Browse all rooms in a grid layout
- Filter by location, min price, max price
- Room cards with images, price, location, quick contact

### Room Details Page (`/room-details?id=X`)
- Full room information
- Multiple images (main + thumbnails)
- Embedded Google Maps
- WhatsApp and call contact buttons
- Related rooms in same location
- Amenities list

### Post Room Page (`/post-room`)
- Form to add new room
- Fields: title, price, location, description, image URL, phone
- Input validation and sanitization
- Real-time image URL validation
- Success/error messages

## 🔒 Security Features

- **Helmet.js**: Sets secure HTTP headers
- **Rate Limiting**: Prevents spam (100 req/15min, 20 rooms/hour)
- **XSS Protection**: Input sanitization via XSS library
- **Input Validation**: Required fields, format checking, URL validation
- **CORS**: Configured for secure cross-origin requests

## 📚 API Endpoints

### GET /api/rooms
Returns all rooms with optional filters
```bash
GET /api/rooms
GET /api/rooms?location=Nakasero
GET /api/rooms?minPrice=300000&maxPrice=800000
```

### GET /api/rooms/:id
Get a single room by ID
```bash
GET /api/rooms/1
```

### POST /api/rooms
Add a new room (rate limited to 20/hour)
```json
{
  "title": "Modern Studio",
  "price": 450000,
  "location": "Nakasero, Kampala",
  "description": "Spacious with WiFi and hot water",
  "image": "https://example.com/image.jpg",
  "phone": "+256701234567",
  "amenities": ["WiFi", "Hot Water"]
}
```

## 🛠️ Using the JavaScript Utilities

The `script.js` provides reusable functions:

```javascript
// Fetch rooms with filters
const rooms = await fetchRooms({ location: 'Nakasero', maxPrice: 600000 });

// Fetch single room
const room = await fetchRoom(1);

// Create a new room
const result = await createRoom(roomData);

// Format currency
formatCurrency(450000); // "UGX 450,000"

// Get URL parameter
const roomId = getUrlParam('id');

// Render room as card
const element = renderRoom(room, 'card');

// Contact functions
contactWhatsapp('+256701234567', 'room title');
makeCall('+256701234567');
```

## 🎨 Customizing the UI

### Modify renderRoom() Function
Located in `public/script.js`, this function controls how rooms display:

```javascript
function renderRoom(room, layout = 'card') {
  if (layout === 'card') {
    return renderRoomCard(room);
  } else if (layout === 'details') {
    return renderRoomDetails(room);
  }
}
```

Modify `renderRoomCard()` or `renderRoomDetails()` to change card styling/layout.

### Change Colors
Edit CSS variables in `public/styles.css`:
```css
:root {
  --primary-color: #ff6b6b;      /* Main accent */
  --secondary-color: #4ecdc4;    /* Secondary accent */
  --dark-color: #2c3e50;         /* Text */
  /* ... more variables ... */
}
```

### Add New Pages
1. Create new HTML file in `public/`
2. Add route in `server.js`
3. Link from navigation

## 📊 Sample Data

5 pre-loaded rooms with:
- Nakasero - Modern Studio (UGX 450,000)
- Kololo - Cozy Apartment (UGX 650,000)
- Kampala Central - Budget Room (UGX 280,000)
- Muyenga - Luxury Apartment (UGX 850,000)
- Bunga - Two-Bedroom House (UGX 950,000)

Edit `data/rooms.json` to modify or add rooms.

## 🚀 Scaling & Future Features

### Ready to Add:
- **Database**: Replace JSON with MongoDB/PostgreSQL
- **Authentication**: Add user accounts and roles
- **Search**: Implement full-text search
- **Filters**: Add more filter options
- **Payments**: Integrate payment gateway
- **Reviews**: Add user reviews/ratings
- **Favorites**: Save favorite rooms
- **Messages**: Direct messaging between users
- **Admin Panel**: Manage listings, users, reports
- **Email**: Send confirmation emails

## 🔧 Troubleshooting

**Port already in use:**
```bash
# Change port
PORT=4000 npm start
```

**Cannot find module 'express':**
```bash
npm install
```

**Images not loading:**
- Ensure image URLs are valid and accessible
- Use direct image links (not cloud storage with auth)
- Check browser console for CORS errors

**Form submission failing:**
- Check browser console for validation errors
- Ensure all required fields are filled
- Verify image URL is accessible

## 📱 Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Mobile browsers (iOS Safari, Chrome Mobile)
- IE11 not supported

## 📝 Notes for Developers

- **Modular Code**: Routes, middleware, and utilities are separated for easy modifications
- **Comments**: All files are well-commented for understanding
- **Error Handling**: Try-catch blocks and validation throughout
- **No Database**: MVP uses JSON file storage (fast to setup)
- **No Authentication**: Anyone can post rooms (suitable for MVP)

## 📄 License

MIT - Feel free to use and modify

## 🤝 Support

For issues or suggestions, create an issue or contact the development team.

---

**Built with ❤️ for Kampala's community**
