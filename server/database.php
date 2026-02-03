<?php
// Database configuration
$host     = "localhost";
$dbname   = "microchip";
$username = "root";      // Default for XAMPP/WAMP
$password = "";          // Default for XAMPP/WAMP (leave empty)

try {
    // Create a new PDO instance
    $conn = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $username, $password);

    // Set error mode to Exception to catch connection issues
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Set default fetch mode to Associative Array
    $conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

    // Optional: Echo for testing only (Remove for production)
    // echo "Connected successfully to microchip database"; 

} catch (PDOException $e) {
    // If connection fails, throw so caller can handle redirect/UI
    throw $e;
}
?>