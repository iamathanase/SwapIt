<?php
// Database configuration template
// Copy this file to db.php and update with your credentials

$host = "localhost";           // Database host
$username = "your_username";   // Database username
$password = "your_password";   // Database password
$database = "your_database";   // Database name

// Create connection
$conn = new mysqli($host, $username, $password, $database);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Set charset to ensure proper handling of special characters
$conn->set_charset("utf8mb4");
?>
