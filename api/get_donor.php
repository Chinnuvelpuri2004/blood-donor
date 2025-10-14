<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once '../config/db.php';

$donor_id = $_GET['id'] ?? '';

if (empty($donor_id)) {
    http_response_code(400);
    echo json_encode(['error' => 'Donor ID is required']);
    exit;
}

try {
    $pdo = getDB();
    
    $stmt = $pdo->prepare("
        SELECT id, name, email, phone, blood_type, location, city, state, 
               is_available, last_donation_date, created_at, updated_at 
        FROM donors WHERE id = ?
    ");
    $stmt->execute([$donor_id]);
    $donor = $stmt->fetch();
    
    if (!$donor) {
        http_response_code(404);
        echo json_encode(['error' => 'Donor not found']);
        exit;
    }
    
    echo json_encode([
        'success' => true,
        'donor' => $donor
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>

