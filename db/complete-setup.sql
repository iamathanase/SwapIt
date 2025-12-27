-- ============================================================
-- SwapIt Complete Database Setup (for phpMyAdmin)
-- Paste this entire script into phpMyAdmin SQL tab
-- ============================================================

-- Create Users table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Profiles table
CREATE TABLE IF NOT EXISTS profiles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    bio TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create Categories table
CREATE TABLE IF NOT EXISTS categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Items table
CREATE TABLE IF NOT EXISTS items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category_id INT NOT NULL,
    condition_status ENUM('New', 'Like New', 'Good', 'Fair', 'Poor') NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    location VARCHAR(255) NOT NULL,
    image_urls JSON,
    owner_id INT NOT NULL,
    status ENUM('available', 'pending', 'swapped', 'deleted') DEFAULT 'available',
    views INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create Cart Items table
CREATE TABLE IF NOT EXISTS cart_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    item_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    days INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_cart_item (user_id, item_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

-- Create Saved Items table
CREATE TABLE IF NOT EXISTS saved_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    item_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    UNIQUE KEY unique_saved_item (user_id, item_id)
);

-- Create Swap Requests table
CREATE TABLE IF NOT EXISTS swap_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    item_id INT NOT NULL,
    requester_id INT NOT NULL,
    owner_id INT NOT NULL,
    status ENUM('pending', 'accepted', 'rejected', 'completed', 'cancelled') DEFAULT 'pending',
    pickup_datetime DATETIME NOT NULL,
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create Reviews table
CREATE TABLE IF NOT EXISTS reviews (
    id INT PRIMARY KEY AUTO_INCREMENT,
    reviewer_id INT NOT NULL,
    reviewed_id INT NOT NULL,
    swap_request_id INT NOT NULL,
    rating INT NOT NULL,
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewed_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (swap_request_id) REFERENCES swap_requests(id) ON DELETE CASCADE,
    UNIQUE KEY unique_review (reviewer_id, swap_request_id)
);

-- Create Messages table
CREATE TABLE IF NOT EXISTS messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    sender_id INT NOT NULL,
    receiver_id INT NOT NULL,
    item_id INT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

-- ============================================================
-- INSERT DEFAULT CATEGORIES
-- ============================================================

INSERT IGNORE INTO categories (name, description) VALUES
('Electronics', 'Phones, laptops, cameras, and other electronic devices'),
('Transport', 'Bicycles, scooters, and transportation items'),
('Books', 'Textbooks, novels, and other reading materials'),
('Clothing', 'Clothes, shoes, and accessories'),
('Music', 'Musical instruments and audio equipment'),
('Sports', 'Sports gear and exercise equipment'),
('Home', 'Furniture, kitchen items, and home appliances'),
('Tools', 'Tools and equipment for various tasks'),
('School Supplies', 'Notebooks, stationery, and academic materials'),
('Other', 'Miscellaneous items');

-- ============================================================
-- INSERT SAMPLE USERS (password: password123)
-- ============================================================

INSERT IGNORE INTO users (email, password_hash, full_name, avatar_url, is_verified) VALUES
('john.doe@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John Doe', 'https://api.dicebear.com/7.x/avataaars/svg?seed=john', TRUE),
('jane.smith@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jane Smith', 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane', TRUE),
('mike.wilson@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mike Wilson', 'https://api.dicebear.com/7.x/avataaars/svg?seed=mike', TRUE),
('sarah.jones@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Sarah Jones', 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', FALSE),
('alex.brown@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Alex Brown', 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex', TRUE);

-- ============================================================
-- INSERT SAMPLE PROFILES
-- ============================================================

INSERT IGNORE INTO profiles (user_id, full_name, email, phone, bio) VALUES
(1, 'John Doe', 'john.doe@example.com', '+1234567890', 'Tech enthusiast and avid reader. Love swapping gadgets!'),
(2, 'Jane Smith', 'jane.smith@example.com', '+1234567891', 'Music lover and sports fan. Always looking for good deals.'),
(3, 'Mike Wilson', 'mike.wilson@example.com', '+1234567892', 'Student at Ashesi. Interested in books and electronics.'),
(4, 'Sarah Jones', 'sarah.jones@example.com', '+1234567893', 'Fashion enthusiast. Sustainable living advocate.'),
(5, 'Alex Brown', 'alex.brown@example.com', '+1234567894', 'DIY hobbyist. Love tools and home improvement projects.');

-- ============================================================
-- INSERT SAMPLE ITEMS
-- ============================================================

INSERT INTO items (title, description, category_id, condition_status, price, location, image_urls, owner_id, status, views) VALUES
('iPhone 12 Pro', 'Excellent condition iPhone 12 Pro, 128GB, Pacific Blue. Comes with original charger and box.', 1, 'Like New', 450.00, 'Accra, Ghana', '["https://picsum.photos/seed/iphone/400/300"]', 1, 'available', 156),
('MacBook Air M1', '2020 MacBook Air with M1 chip, 8GB RAM, 256GB SSD. Perfect for students.', 1, 'Good', 750.00, 'Tema, Ghana', '["https://picsum.photos/seed/macbook/400/300"]', 2, 'available', 234),
('Sony WH-1000XM4', 'Premium noise-cancelling headphones. Battery life still excellent.', 1, 'Like New', 180.00, 'Kumasi, Ghana', '["https://picsum.photos/seed/sony/400/300"]', 3, 'available', 89),
('Mountain Bike', 'Trek Marlin 5, 29-inch wheels. Great for campus commuting.', 2, 'Good', 320.00, 'Berekuso, Ghana', '["https://picsum.photos/seed/bike/400/300"]', 1, 'available', 67),
('Electric Scooter', 'Xiaomi Mi Electric Scooter. Range: 30km. Max speed: 25km/h.', 2, 'Fair', 200.00, 'Accra, Ghana', '["https://picsum.photos/seed/scooter/400/300"]', 4, 'pending', 112),
('Introduction to Algorithms', 'CLRS 3rd Edition. Some highlighting but good condition.', 3, 'Good', 45.00, 'Berekuso, Ghana', '["https://picsum.photos/seed/algo/400/300"]', 3, 'available', 45),
('Clean Code', 'Robert C. Martin classic. Must-read for developers.', 3, 'Like New', 30.00, 'Accra, Ghana', '["https://picsum.photos/seed/cleancode/400/300"]', 2, 'available', 78),
('Nike Air Max 90', 'Size 10 US, worn twice. White/Black colorway.', 4, 'Like New', 85.00, 'Accra, Ghana', '["https://picsum.photos/seed/nike/400/300"]', 4, 'available', 92),
('Yamaha Acoustic Guitar', 'Yamaha F310, perfect for beginners. Includes case and picks.', 5, 'Good', 150.00, 'Berekuso, Ghana', '["https://picsum.photos/seed/guitar/400/300"]', 2, 'available', 123),
('Basketball', 'Spalding official size. Indoor/outdoor use.', 6, 'Good', 25.00, 'Berekuso, Ghana', '["https://picsum.photos/seed/basketball/400/300"]', 5, 'available', 34),
('Yoga Mat Set', 'Premium yoga mat with blocks and strap. 6mm thickness.', 6, 'New', 40.00, 'Accra, Ghana', '["https://picsum.photos/seed/yoga/400/300"]', 4, 'available', 28),
('Desk Lamp', 'LED desk lamp with adjustable brightness. USB charging port.', 7, 'Like New', 35.00, 'Tema, Ghana', '["https://picsum.photos/seed/lamp/400/300"]', 1, 'available', 41);

-- ============================================================
-- INSERT SAMPLE CART ITEMS
-- ============================================================

INSERT INTO cart_items (user_id, item_id, quantity, days) VALUES
(1, 6, 1, 7),
(2, 4, 1, 3),
(3, 8, 1, 14),
(4, 2, 1, 30);

-- ============================================================
-- INSERT SAMPLE SAVED ITEMS
-- ============================================================

INSERT INTO saved_items (user_id, item_id) VALUES
(1, 2), (1, 9), (2, 1), (2, 9), (3, 4), (3, 8), (4, 7), (5, 3);

-- ============================================================
-- INSERT SAMPLE SWAP REQUESTS
-- ============================================================

INSERT INTO swap_requests (item_id, requester_id, owner_id, status, pickup_datetime, message) VALUES
(1, 2, 1, 'pending', '2025-12-30 10:00:00', 'Hi! I am interested in renting your iPhone for a week. Is it still available?'),
(2, 3, 2, 'accepted', '2025-12-28 14:00:00', 'Need the MacBook for a project. Will take good care of it!'),
(4, 5, 1, 'completed', '2025-12-20 09:00:00', 'Great bike! Thanks for the smooth transaction.'),
(9, 1, 2, 'pending', '2026-01-02 16:00:00', 'Would love to try the guitar. I am learning to play!');

-- ============================================================
-- INSERT SAMPLE REVIEWS
-- ============================================================

INSERT INTO reviews (reviewer_id, reviewed_id, swap_request_id, rating, comment) VALUES
(5, 1, 3, 5, 'John was super helpful and the bike was exactly as described. Highly recommend!'),
(1, 5, 3, 5, 'Alex took great care of my bike. Would swap with again!');

-- ============================================================
-- INSERT SAMPLE MESSAGES
-- ============================================================

INSERT INTO messages (sender_id, receiver_id, item_id, message, is_read) VALUES
(2, 1, 1, 'Hi John! Is the iPhone still available? I am very interested.', TRUE),
(1, 2, 1, 'Yes it is! When would you like to pick it up?', TRUE),
(2, 1, 1, 'How about this Saturday at 10am?', FALSE),
(3, 2, 2, 'Hey Jane, the MacBook looks great. Any scratches on the screen?', TRUE),
(2, 3, 2, 'No scratches at all! It has been in a case since day one.', TRUE);

-- ============================================================
-- DONE! Test login: john.doe@example.com / password123
-- ============================================================
