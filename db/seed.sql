-- ============================================================
-- SwapIt Sample Data
-- Run this AFTER schema.sql to populate test data
-- ============================================================

-- ============================================================
-- SAMPLE USERS (passwords are hashed versions of 'password123')
-- ============================================================

INSERT INTO users (email, password_hash, full_name, avatar_url, is_verified) VALUES
('john.doe@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John Doe', 'https://api.dicebear.com/7.x/avataaars/svg?seed=john', TRUE),
('jane.smith@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jane Smith', 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane', TRUE),
('mike.wilson@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mike Wilson', 'https://api.dicebear.com/7.x/avataaars/svg?seed=mike', TRUE),
('sarah.jones@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Sarah Jones', 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', FALSE),
('alex.brown@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Alex Brown', 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex', TRUE);

-- ============================================================
-- USER PROFILES
-- ============================================================

INSERT INTO profiles (user_id, full_name, email, phone, bio, avatar_url) VALUES
(1, 'John Doe', 'john.doe@example.com', '+1234567890', 'Tech enthusiast and avid reader. Love swapping gadgets!', 'https://api.dicebear.com/7.x/avataaars/svg?seed=john'),
(2, 'Jane Smith', 'jane.smith@example.com', '+1234567891', 'Music lover and sports fan. Always looking for good deals.', 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane'),
(3, 'Mike Wilson', 'mike.wilson@example.com', '+1234567892', 'Student at Ashesi. Interested in books and electronics.', 'https://api.dicebear.com/7.x/avataaars/svg?seed=mike'),
(4, 'Sarah Jones', 'sarah.jones@example.com', '+1234567893', 'Fashion enthusiast. Sustainable living advocate.', 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah'),
(5, 'Alex Brown', 'alex.brown@example.com', '+1234567894', 'DIY hobbyist. Love tools and home improvement projects.', 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex');

-- ============================================================
-- SAMPLE ITEMS
-- ============================================================

INSERT INTO items (title, description, category_id, condition_status, price, location, image_urls, owner_id, status, views) VALUES
-- Electronics (category_id = 1)
('iPhone 12 Pro', 'Excellent condition iPhone 12 Pro, 128GB, Pacific Blue. Comes with original charger and box.', 1, 'Like New', 450.00, 'Accra, Ghana', '["https://picsum.photos/seed/iphone/400/300"]', 1, 'available', 156),
('MacBook Air M1', '2020 MacBook Air with M1 chip, 8GB RAM, 256GB SSD. Perfect for students.', 1, 'Good', 750.00, 'Tema, Ghana', '["https://picsum.photos/seed/macbook/400/300"]', 2, 'available', 234),
('Sony WH-1000XM4', 'Premium noise-cancelling headphones. Battery life still excellent.', 1, 'Like New', 180.00, 'Kumasi, Ghana', '["https://picsum.photos/seed/sony/400/300"]', 3, 'available', 89),

-- Transport (category_id = 2)
('Mountain Bike', 'Trek Marlin 5, 29-inch wheels. Great for campus commuting.', 2, 'Good', 320.00, 'Berekuso, Ghana', '["https://picsum.photos/seed/bike/400/300"]', 1, 'available', 67),
('Electric Scooter', 'Xiaomi Mi Electric Scooter. Range: 30km. Max speed: 25km/h.', 2, 'Fair', 200.00, 'Accra, Ghana', '["https://picsum.photos/seed/scooter/400/300"]', 4, 'pending', 112),

-- Books (category_id = 3)
('Introduction to Algorithms', 'CLRS 3rd Edition. Some highlighting but good condition.', 3, 'Good', 45.00, 'Berekuso, Ghana', '["https://picsum.photos/seed/algo/400/300"]', 3, 'available', 45),
('Clean Code', 'Robert C. Martin classic. Must-read for developers.', 3, 'Like New', 30.00, 'Accra, Ghana', '["https://picsum.photos/seed/cleancode/400/300"]', 2, 'available', 78),
('Design Patterns', 'Gang of Four book. Hardcover edition.', 3, 'Good', 35.00, 'Tema, Ghana', '["https://picsum.photos/seed/patterns/400/300"]', 5, 'available', 34),

-- Clothing (category_id = 4)
('Nike Air Max 90', 'Size 10 US, worn twice. White/Black colorway.', 4, 'Like New', 85.00, 'Accra, Ghana', '["https://picsum.photos/seed/nike/400/300"]', 4, 'available', 92),
('Leather Jacket', 'Genuine leather, size M. Classic style.', 4, 'Good', 120.00, 'Kumasi, Ghana', '["https://picsum.photos/seed/jacket/400/300"]', 1, 'available', 56),

-- Music (category_id = 5)
('Yamaha Acoustic Guitar', 'Yamaha F310, perfect for beginners. Includes case and picks.', 5, 'Good', 150.00, 'Berekuso, Ghana', '["https://picsum.photos/seed/guitar/400/300"]', 2, 'available', 123),
('MIDI Keyboard', 'Akai MPK Mini MK3. Great for music production.', 5, 'Like New', 95.00, 'Accra, Ghana', '["https://picsum.photos/seed/midi/400/300"]', 3, 'available', 67),

-- Sports (category_id = 6)
('Basketball', 'Spalding official size. Indoor/outdoor use.', 6, 'Good', 25.00, 'Berekuso, Ghana', '["https://picsum.photos/seed/basketball/400/300"]', 5, 'available', 34),
('Yoga Mat Set', 'Premium yoga mat with blocks and strap. 6mm thickness.', 6, 'New', 40.00, 'Accra, Ghana', '["https://picsum.photos/seed/yoga/400/300"]', 4, 'available', 28),

-- Home (category_id = 7)
('Desk Lamp', 'LED desk lamp with adjustable brightness. USB charging port.', 7, 'Like New', 35.00, 'Tema, Ghana', '["https://picsum.photos/seed/lamp/400/300"]', 1, 'available', 41),
('Mini Fridge', 'Compact fridge, perfect for dorm rooms. 50L capacity.', 7, 'Good', 180.00, 'Berekuso, Ghana', '["https://picsum.photos/seed/fridge/400/300"]', 5, 'available', 89);

-- ============================================================
-- SAMPLE CART ITEMS
-- ============================================================

INSERT INTO cart_items (user_id, item_id, quantity, days) VALUES
(1, 6, 1, 7),   -- John wants to rent the Algorithms book for 7 days
(2, 4, 1, 3),  -- Jane wants the Mountain Bike for 3 days
(3, 9, 1, 14), -- Mike wants the Nike shoes for 2 weeks
(4, 2, 1, 30); -- Sarah wants the MacBook for a month

-- ============================================================
-- SAMPLE SAVED/WISHLIST ITEMS
-- ============================================================

INSERT INTO saved_items (user_id, item_id) VALUES
(1, 2),  -- John saved MacBook
(1, 11), -- John saved Guitar
(2, 1),  -- Jane saved iPhone
(2, 12), -- Jane saved MIDI Keyboard
(3, 4),  -- Mike saved Mountain Bike
(3, 10), -- Mike saved Leather Jacket
(4, 7),  -- Sarah saved Clean Code
(5, 3);  -- Alex saved Sony Headphones

-- ============================================================
-- SAMPLE SWAP REQUESTS
-- ============================================================

INSERT INTO swap_requests (item_id, requester_id, owner_id, status, pickup_datetime, message) VALUES
(1, 2, 1, 'pending', '2025-12-30 10:00:00', 'Hi! I am interested in renting your iPhone for a week. Is it still available?'),
(2, 3, 2, 'accepted', '2025-12-28 14:00:00', 'Need the MacBook for a project. Will take good care of it!'),
(4, 5, 1, 'completed', '2025-12-20 09:00:00', 'Great bike! Thanks for the smooth transaction.'),
(11, 1, 2, 'pending', '2026-01-02 16:00:00', 'Would love to try the guitar. I am learning to play!'),
(6, 4, 3, 'rejected', '2025-12-25 11:00:00', 'Need this for my algorithms class.');

-- ============================================================
-- SAMPLE REVIEWS
-- ============================================================

INSERT INTO reviews (reviewer_id, reviewed_id, swap_request_id, rating, comment) VALUES
(5, 1, 3, 5, 'John was super helpful and the bike was exactly as described. Highly recommend!'),
(1, 5, 3, 5, 'Alex took great care of my bike. Would swap with again!');

-- ============================================================
-- SAMPLE MESSAGES
-- ============================================================

INSERT INTO messages (sender_id, receiver_id, item_id, message, is_read) VALUES
(2, 1, 1, 'Hi John! Is the iPhone still available? I am very interested.', TRUE),
(1, 2, 1, 'Yes it is! When would you like to pick it up?', TRUE),
(2, 1, 1, 'How about this Saturday at 10am?', FALSE),
(3, 2, 2, 'Hey Jane, the MacBook looks great. Any scratches on the screen?', TRUE),
(2, 3, 2, 'No scratches at all! It has been in a case since day one.', TRUE),
(5, 1, 4, 'Thanks for the bike rental! It was perfect for my weekend trip.', TRUE);
