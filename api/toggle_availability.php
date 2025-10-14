<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (empty($input['donor_id'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Donor ID is required']);
    exit;
}

if (!isset($input['is_available'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Availability status is required']);
    exit;
}

try {
    $pdo = getDB();
    
    // Check if donor exists
    $stmt = $pdo->prepare("SELECT id, name, is_available FROM donors WHERE id = ?");
    $stmt->execute([$input['donor_id']]);
    $donor = $stmt->fetch();
    
    if (!$donor) {
        http_response_code(404);
        echo json_encode(['error' => 'Donor not found']);
        exit;
    }
    
    // Update availability
    $stmt = $pdo->prepare("UPDATE donors SET is_available = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?");
    $stmt->execute([(bool)$input['is_available'], $input['donor_id']]);
    
    echo json_encode([
        'success' => true,
        'message' => 'Availability updated successfully',
        'donor' => [
            'id' => $donor['id'],
            'name' => $donor['name'],
            'is_available' => (bool)$input['is_available']
        ]
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>

