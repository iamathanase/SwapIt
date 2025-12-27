<?php
/**
 * Reviews API - Handles the Rate step after swap completion
 */
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Credentials: true');
require_once '../config/db.php';

function sanitize_input($data) {
    return htmlspecialchars(trim(stripslashes($data)));
}

// Submit review (Rate step)
if ($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST['action']) && $_POST['action'] == 'create') {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Not authenticated']);
        exit;
    }
    
    $reviewer_id = $_SESSION['user_id'];
    $request_id = intval($_POST['request_id']);
    $rating = intval($_POST['rating']);
    $comment = isset($_POST['comment']) ? sanitize_input($_POST['comment']) : '';
    
    if ($rating < 1 || $rating > 5) {
        echo json_encode(['success' => false, 'message' => 'Rating must be between 1 and 5']);
        exit;
    }
    
    // Get swap request and determine who to review
    $stmt = $conn->prepare("SELECT * FROM swap_requests WHERE id = ? AND status = 'completed'");
    $stmt->bind_param("i", $request_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Swap request not found or not completed']);
        exit;
    }
    
    $request = $result->fetch_assoc();
    
    // Determine who is being reviewed
    if ($reviewer_id == $request['requester_id']) {
        $reviewed_id = $request['owner_id'];
    } elseif ($reviewer_id == $request['owner_id']) {
        $reviewed_id = $request['requester_id'];
    } else {
        echo json_encode(['success' => false, 'message' => 'You are not part of this swap']);
        exit;
    }
    
    // Check if already reviewed
    $stmt = $conn->prepare("SELECT id FROM reviews WHERE reviewer_id = ? AND swap_request_id = ?");
    $stmt->bind_param("ii", $reviewer_id, $request_id);
    $stmt->execute();
    if ($stmt->get_result()->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'You have already reviewed this swap']);
        exit;
    }
    
    // Create review
    $stmt = $conn->prepare("INSERT INTO reviews (reviewer_id, reviewed_id, swap_request_id, rating, comment) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("iiiis", $reviewer_id, $reviewed_id, $request_id, $rating, $comment);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Review submitted successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to submit review']);
    }
    exit;
}

// Get user's reviews (received)
if ($_SERVER["REQUEST_METHOD"] == "GET" && isset($_GET['action']) && $_GET['action'] == 'received') {
    $user_id = isset($_GET['user_id']) ? intval($_GET['user_id']) : (isset($_SESSION['user_id']) ? $_SESSION['user_id'] : 0);
    
    if (!$user_id) {
        echo json_encode(['success' => false, 'message' => 'User ID required']);
        exit;
    }
    
    $stmt = $conn->prepare("SELECT r.*, u.full_name as reviewer_name, u.avatar_url as reviewer_avatar
                            FROM reviews r
                            JOIN users u ON r.reviewer_id = u.id
                            WHERE r.reviewed_id = ?
                            ORDER BY r.created_at DESC");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $reviews = [];
    while ($row = $result->fetch_assoc()) {
        $reviews[] = $row;
    }
    
    // Calculate average rating
    $avg_rating = 0;
    if (count($reviews) > 0) {
        $total = array_sum(array_column($reviews, 'rating'));
        $avg_rating = round($total / count($reviews), 1);
    }
    
    echo json_encode(['success' => true, 'reviews' => $reviews, 'average_rating' => $avg_rating, 'total_reviews' => count($reviews)]);
    exit;
}

// Get pending reviews (swaps user needs to review)
if ($_SERVER["REQUEST_METHOD"] == "GET" && isset($_GET['action']) && $_GET['action'] == 'pending') {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Not authenticated']);
        exit;
    }
    
    $user_id = $_SESSION['user_id'];
    
    // Get completed swaps where user hasn't left a review
    $stmt = $conn->prepare("SELECT sr.*, i.title as item_title, i.image_urls,
                            CASE WHEN sr.requester_id = ? THEN u_owner.full_name ELSE u_req.full_name END as other_user_name,
                            CASE WHEN sr.requester_id = ? THEN u_owner.avatar_url ELSE u_req.avatar_url END as other_user_avatar
                            FROM swap_requests sr
                            JOIN items i ON sr.item_id = i.id
                            JOIN users u_owner ON sr.owner_id = u_owner.id
                            JOIN users u_req ON sr.requester_id = u_req.id
                            LEFT JOIN reviews r ON r.swap_request_id = sr.id AND r.reviewer_id = ?
                            WHERE sr.status = 'completed' 
                            AND (sr.requester_id = ? OR sr.owner_id = ?)
                            AND r.id IS NULL
                            ORDER BY sr.updated_at DESC");
    $stmt->bind_param("iiiii", $user_id, $user_id, $user_id, $user_id, $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $pending = [];
    while ($row = $result->fetch_assoc()) {
        $row['image_urls'] = json_decode($row['image_urls'], true) ?: [];
        $pending[] = $row;
    }
    
    echo json_encode(['success' => true, 'pending_reviews' => $pending]);
    exit;
}
?>
