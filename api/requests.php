<?php
/**
 * Swap Requests API - Handles the Request → Approve → Return flow
 */
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Credentials: true');
require_once '../config/db.php';

function sanitize_input($data) {
    return htmlspecialchars(trim(stripslashes($data)));
}

// Create swap request (Request step)
if ($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST['action']) && $_POST['action'] == 'create') {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Not authenticated']);
        exit;
    }
    
    $requester_id = $_SESSION['user_id'];
    $item_id = intval($_POST['item_id']);
    $pickup_datetime = sanitize_input($_POST['pickup_datetime']);
    $message = isset($_POST['message']) ? sanitize_input($_POST['message']) : '';
    
    // Get item owner
    $stmt = $conn->prepare("SELECT owner_id, status FROM items WHERE id = ?");
    $stmt->bind_param("i", $item_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Item not found']);
        exit;
    }
    
    $item = $result->fetch_assoc();
    
    if ($item['status'] !== 'available') {
        echo json_encode(['success' => false, 'message' => 'Item is not available']);
        exit;
    }
    
    if ($item['owner_id'] == $requester_id) {
        echo json_encode(['success' => false, 'message' => 'Cannot request your own item']);
        exit;
    }
    
    // Check for existing pending request
    $stmt = $conn->prepare("SELECT id FROM swap_requests WHERE item_id = ? AND requester_id = ? AND status = 'pending'");
    $stmt->bind_param("ii", $item_id, $requester_id);
    $stmt->execute();
    if ($stmt->get_result()->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'You already have a pending request for this item']);
        exit;
    }
    
    // Create request
    $stmt = $conn->prepare("INSERT INTO swap_requests (item_id, requester_id, owner_id, pickup_datetime, message, status) VALUES (?, ?, ?, ?, ?, 'pending')");
    $stmt->bind_param("iiiss", $item_id, $requester_id, $item['owner_id'], $pickup_datetime, $message);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Request sent successfully', 'request_id' => $conn->insert_id]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to create request']);
    }
    exit;
}

// Get incoming requests (for item owners - Approve step)
if ($_SERVER["REQUEST_METHOD"] == "GET" && isset($_GET['action']) && $_GET['action'] == 'incoming') {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Not authenticated']);
        exit;
    }
    
    $owner_id = $_SESSION['user_id'];
    $stmt = $conn->prepare("SELECT sr.*, i.title as item_title, i.price, i.image_urls, u.full_name as requester_name, u.avatar_url as requester_avatar
                            FROM swap_requests sr
                            JOIN items i ON sr.item_id = i.id
                            JOIN users u ON sr.requester_id = u.id
                            WHERE sr.owner_id = ?
                            ORDER BY sr.created_at DESC");
    $stmt->bind_param("i", $owner_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $requests = [];
    while ($row = $result->fetch_assoc()) {
        $row['image_urls'] = json_decode($row['image_urls'], true) ?: [];
        $requests[] = $row;
    }
    
    echo json_encode(['success' => true, 'requests' => $requests]);
    exit;
}

// Get outgoing requests (requests user has made)
if ($_SERVER["REQUEST_METHOD"] == "GET" && isset($_GET['action']) && $_GET['action'] == 'outgoing') {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Not authenticated']);
        exit;
    }
    
    $requester_id = $_SESSION['user_id'];
    $stmt = $conn->prepare("SELECT sr.*, i.title as item_title, i.price, i.image_urls, u.full_name as owner_name, u.avatar_url as owner_avatar
                            FROM swap_requests sr
                            JOIN items i ON sr.item_id = i.id
                            JOIN users u ON sr.owner_id = u.id
                            WHERE sr.requester_id = ?
                            ORDER BY sr.created_at DESC");
    $stmt->bind_param("i", $requester_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $requests = [];
    while ($row = $result->fetch_assoc()) {
        $row['image_urls'] = json_decode($row['image_urls'], true) ?: [];
        $requests[] = $row;
    }
    
    echo json_encode(['success' => true, 'requests' => $requests]);
    exit;
}

// Approve or reject request (Approve step)
if ($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST['action']) && $_POST['action'] == 'respond') {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Not authenticated']);
        exit;
    }
    
    $owner_id = $_SESSION['user_id'];
    $request_id = intval($_POST['request_id']);
    $response = $_POST['response']; // 'accepted' or 'rejected'
    
    if (!in_array($response, ['accepted', 'rejected'])) {
        echo json_encode(['success' => false, 'message' => 'Invalid response']);
        exit;
    }
    
    // Verify ownership
    $stmt = $conn->prepare("SELECT sr.*, i.id as item_id FROM swap_requests sr JOIN items i ON sr.item_id = i.id WHERE sr.id = ? AND sr.owner_id = ?");
    $stmt->bind_param("ii", $request_id, $owner_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Request not found or unauthorized']);
        exit;
    }
    
    $request = $result->fetch_assoc();
    
    $conn->begin_transaction();
    try {
        // Update request status
        $stmt = $conn->prepare("UPDATE swap_requests SET status = ? WHERE id = ?");
        $stmt->bind_param("si", $response, $request_id);
        $stmt->execute();
        
        // If accepted, mark item as pending
        if ($response === 'accepted') {
            $stmt = $conn->prepare("UPDATE items SET status = 'pending' WHERE id = ?");
            $stmt->bind_param("i", $request['item_id']);
            $stmt->execute();
            
            // Reject other pending requests for this item
            $stmt = $conn->prepare("UPDATE swap_requests SET status = 'rejected' WHERE item_id = ? AND id != ? AND status = 'pending'");
            $stmt->bind_param("ii", $request['item_id'], $request_id);
            $stmt->execute();
        }
        
        $conn->commit();
        echo json_encode(['success' => true, 'message' => 'Request ' . $response]);
    } catch (Exception $e) {
        $conn->rollback();
        echo json_encode(['success' => false, 'message' => 'Failed to update request']);
    }
    exit;
}

// Complete swap (Return step)
if ($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST['action']) && $_POST['action'] == 'complete') {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Not authenticated']);
        exit;
    }
    
    $user_id = $_SESSION['user_id'];
    $request_id = intval($_POST['request_id']);
    
    // Verify user is owner or requester
    $stmt = $conn->prepare("SELECT * FROM swap_requests WHERE id = ? AND (owner_id = ? OR requester_id = ?) AND status = 'accepted'");
    $stmt->bind_param("iii", $request_id, $user_id, $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Request not found or not in accepted state']);
        exit;
    }
    
    $request = $result->fetch_assoc();
    
    $conn->begin_transaction();
    try {
        // Mark request as completed
        $stmt = $conn->prepare("UPDATE swap_requests SET status = 'completed' WHERE id = ?");
        $stmt->bind_param("i", $request_id);
        $stmt->execute();
        
        // Mark item as available again
        $stmt = $conn->prepare("UPDATE items SET status = 'available' WHERE id = ?");
        $stmt->bind_param("i", $request['item_id']);
        $stmt->execute();
        
        $conn->commit();
        echo json_encode(['success' => true, 'message' => 'Swap completed successfully']);
    } catch (Exception $e) {
        $conn->rollback();
        echo json_encode(['success' => false, 'message' => 'Failed to complete swap']);
    }
    exit;
}

// Cancel request
if ($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST['action']) && $_POST['action'] == 'cancel') {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Not authenticated']);
        exit;
    }
    
    $user_id = $_SESSION['user_id'];
    $request_id = intval($_POST['request_id']);
    
    $stmt = $conn->prepare("SELECT * FROM swap_requests WHERE id = ? AND requester_id = ? AND status = 'pending'");
    $stmt->bind_param("ii", $request_id, $user_id);
    $stmt->execute();
    
    if ($stmt->get_result()->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Request not found or cannot be cancelled']);
        exit;
    }
    
    $stmt = $conn->prepare("UPDATE swap_requests SET status = 'cancelled' WHERE id = ?");
    $stmt->bind_param("i", $request_id);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Request cancelled']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to cancel request']);
    }
    exit;
}
?>
