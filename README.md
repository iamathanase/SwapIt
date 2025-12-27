# SwapIt - Campus Sharing Platform

🔗 **Live Site**: [https://swap-it.wuaze.com](https://swap-it.wuaze.com)

SwapIt is a peer-to-peer sharing platform designed for students to borrow, lend, and share items within their campus community.

## Features

- **User Authentication**: Secure signup, login, password reset, and session management
- **Browse Items**: Filter and search items by category, location, and price
- **Request System**: Send swap requests, approve/reject incoming requests
- **Add Listings**: Create new item listings with images
- **My Requests**: Track incoming and outgoing swap requests
- **Reviews & Ratings**: Rate completed swaps to build reputation
- **Wishlist**: Save items for later
- **Shopping Cart**: Manage items for borrowing
- **User Dashboard**: Track your listings and activity
- **Profile Management**: Update your profile and avatar
- **Dark/Light Mode**: Toggle between dark and light themes

## Core Swap Flow

1. **Discover** - Explore items around you, from tools to tech to treasures
2. **Request** - Send a quick request for items you like
3. **Approve** - Owner reviews and approves your request
4. **Return & Rate** - Return the item and leave a rating

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: PHP 7.4+
- **Database**: MySQL
- **Hosting**: InfinityFree

## Project Structure

```
SwapIt/
├── api/                    # PHP API endpoints
│   ├── auth.php           # Authentication API
│   ├── items.php          # Items/listings API
│   ├── requests.php       # Swap requests API
│   ├── reviews.php        # Reviews API
│   └── password-reset.php # Password reset API
├── config/                 # Configuration files
│   ├── db.php             # Database connection (not in repo)
│   └── db.example.php     # Database config template
├── db/                     # Database scripts
│   ├── schema.sql         # Database schema
│   ├── seed.sql           # Sample data
│   └── complete-setup.sql # All-in-one setup
├── docs/                   # Documentation
├── public/                 # Frontend files
│   ├── assets/
│   │   ├── css/           # Stylesheets
│   │   ├── js/            # JavaScript files
│   │   └── images/        # Image assets
│   ├── pages/             # HTML pages
│   └── home.html          # Landing page
└── README.md
```

## Setup Instructions

### Prerequisites

- PHP 7.4 or higher
- MySQL 5.7 or higher
- Web server (Apache/Nginx) or PHP built-in server

### Database Setup

1. Create the database by running the complete setup:
   ```sql
   mysql -u root -p < db/complete-setup.sql
   ```

2. Copy `config/db.example.php` to `config/db.php` and update with your credentials:
   ```php
   $host = "localhost";
   $username = "your_username";
   $password = "your_password";
   $database = "your_database";
   ```

### Running Locally

1. Start your web server pointing to the project root
2. Or use PHP's built-in server:
   ```bash
   php -S localhost:8000
   ```
3. Open `http://localhost:8000/public/home.html` in your browser

## Pages

| Page | URL | Description |
|------|-----|-------------|
| Home | `/public/home.html` | Landing page |
| Login | `/public/pages/login.html` | User login |
| Signup | `/public/pages/signup.html` | User registration |
| Reset Password | `/public/pages/reset-password.html` | Password recovery |
| Dashboard | `/public/pages/dashboard.html` | User dashboard |
| Browse | `/public/pages/browse.html` | Browse items |
| Add Listing | `/public/pages/add-listing.html` | Create new listing |
| My Requests | `/public/pages/my-requests.html` | Manage swap requests |
| Wishlist | `/public/pages/wishlist.html` | Saved items |
| Cart | `/public/pages/cart.html` | Shopping cart |
| Profile | `/public/pages/profile.html` | User profile |

## API Endpoints

### Authentication (`/api/auth.php`)
- `signup` - Register new user
- `login` - User login
- `logout` - User logout
- `check_auth` - Check session status
- `update_profile` - Update user profile

### Items (`/api/items.php`)
- `get_items` - List all items with filters
- `get_item` - Get single item details
- `create_listing` - Create new listing

### Requests (`/api/requests.php`)
- `create` - Create swap request
- `get_incoming` - Get incoming requests
- `get_outgoing` - Get outgoing requests
- `update_status` - Approve/reject requests

### Reviews (`/api/reviews.php`)
- `create` - Submit a review
- `get` - Get reviews for a user

## Test Account

- **Email**: abayoatha123@gmail.com
- **Password**: password123

## Team

- Athanase Abayo - Product Designer
- Victoria Ama Nyonator - Community Lead
- Olivier Kwizera - Engineering
- Mabinty Mambu - Operations

## License

© 2025 SwapIt Ltd. All rights reserved.
