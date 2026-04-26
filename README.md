# BizTrack – Small Business Inventory & Billing System (Frontend)

## Tech Stack
- React 18 + Functional Components + Hooks
- Tailwind CSS v3
- Axios
- React Router DOM v6
- Framer Motion
- Lucide React (icons)
- React Hot Toast (notifications)

## Project Structure
```
src/
├── components/
│   ├── Layout.jsx       # Main layout wrapper
│   ├── Sidebar.jsx      # Navigation sidebar
│   ├── Navbar.jsx       # Top navbar
│   ├── StatCard.jsx     # Dashboard stat card
│   ├── EmptyState.jsx   # Empty state UI
│   ├── Modal.jsx        # Reusable modal
│   └── Spinner.jsx      # Loading spinner
├── pages/
│   ├── Dashboard.jsx    # Overview + stats
│   ├── AddProduct.jsx   # Add product form
│   ├── ProductList.jsx  # Product table + delete
│   └── Billing.jsx      # Invoice generator
├── services/
│   └── api.js           # Axios API calls
├── App.jsx
├── index.js
└── index.css
```

## Setup & Run

### 1. Install dependencies
```bash
cd frontend
npm install
```

### 2. Configure API URL
Edit `.env` file:
```
REACT_APP_API_URL=http://localhost:5000
```

### 3. Start development server
```bash
npm start
```
App runs at: http://localhost:3000

### 4. Build for production
```bash
npm run build
```

## API Endpoints Expected
| Method | Endpoint              | Description       |
|--------|-----------------------|-------------------|
| GET    | /products             | Fetch all products|
| POST   | /add-product          | Add new product   |
| DELETE | /delete-product/:id   | Delete a product  |

## Features
- Dashboard with live inventory stats
- Add product with validation + preview
- Product list with search, filter, delete
- Invoice generator with GST calculation + print
- Responsive sidebar navigation
- Toast notifications
- Loading & empty states
- Framer Motion animations
