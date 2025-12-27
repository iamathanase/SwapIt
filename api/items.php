<?php
/**
 * Items API - Handles item discovery, listing, and management
 */
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Credentials: true');
require_once '../config/db.php';

// Get all available items (Discover)
if ($_SERVER["REQUEST_METHOD"] == "GET" && isset($_GET['action']) && $_GET['action'] == 'list') {
    $category = isset($_GET['category']) ? $_GET['category'] : null;
    $location = isset($_GET['location']) ? $_GET['location'] : null;
    $search = isset($_GET['search']) ? $_GET['search'] : null;
    
    $sql = "SELECT i.*, c.name as category_name, u.full_name as owner_name 
            FROM items i 
            JOIN categories c ON i.category_id = c.id 
            JOIN users u ON i.owner_id = u.id 
            WHERE i.status = 'available'";
    $params = [];
    $types = "";
    
    if ($category) {
        $sql .= " AND c.name = ?";
        $params[] = $category;
        $types .= "s";
    }
    
    if ($location) {
        $sql .= " AND i.location LIKE ?";
        $params[] = "%$location%";
        $types .= "s";
    }
    
    if ($search) {
        $sql .= " AND (i.title LIKE ? OR i.description LIKE ?)";
        $params[] = "%$search%";
        $params[] = "%$search%";
        $types .= "ss";
    }
    
    $sql .= " ORDER BY i.created_at DESC";
    
    $stmt = $conn->prepare($sql);
    if (!empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    $result = $stmt->get_result();
    
    $items = [];
    while ($row = $result->fetch_assoc()) {
        $row['image_urls'] = json_decode($row['image_urls'], true) ?: [];
        $items[] = $row;
    }
    
    echo json_encode(['success' => true, 'items' => $items]);
    exit;
}

// Get single item details
if ($_SERVER["REQUEST_METHOD"] == "GET" && isset($_GET['action']) && $_GET['action'] == 'get') {
    $item_id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    
    if (!$item_id) {
        echo json_encode(['success' => false, 'message' => 'Item ID required']);
        exit;
    }
    
    $stmt = $conn->prepare("SELECT i.*, c.name as category_name, u.full_name as owner_name, u.avatar_url as owner_avatar
                            FROM items i 
                            JOIN categories c ON i.category_id = c.id 
                            JOIN users u ON i.owner_id = u.id 
                            WHERE i.id = ?");
    $stmt->bind_param("i", $item_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Item not found']);
        exit;
    }
    
    $item = $result->fetch_assoc();
    $item['image_urls'] = json_decode($item['image_urls'], true) ?: [];
    
    // Increment view count
    $conn->query("UPDATE items SET views = views + 1 WHERE id = $item_id");
    
    echo json_encode(['success' => true, 'item' => $item]);
    exit;
}

// Get user's own listings
if ($_SERVER["REQUEST_METHOD"] == "GET" && isset($_GET['action']) && $_GET['action'] == 'my_listings') {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Not authenticated']);
        exit;
    }
    
    $user_id = $_SESSION['user_id'];
    $stmt = $conn->prepare("SELECT i.*, c.name as category_name 
                            FROM items i 
                            JOIN categories c ON i.category_id = c.id 
                            WHERE i.owner_id = ? 
                            ORDER BY i.created_at DESC");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $items = [];
    while ($row = $result->fetch_assoc()) {
        $row['image_urls'] = json_decode($row['image_urls'], true) ?: [];
        $items[] = $row;
    }
    
    echo json_encode(['success' => true, 'items' => $items]);
    exit;
}

// Get categories
if ($_SERVER["REQUEST_METHOD"] == "GET" && isset($_GET['action']) && $_GET['action'] == 'categories') {
    $result = $conn->query("SELECT * FROM categories ORDER BY name");
    $categories = [];
    while ($row = $result->fetch_assoc()) {
        $categories[] = $row;
    }
    echo json_encode(['success' => true, 'categories' => $categories]);
    exit;
}
?>
