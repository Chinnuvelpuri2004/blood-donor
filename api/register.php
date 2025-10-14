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

// Validate required fields
$required_fields = ['name', 'email', 'phone', 'blood_type', 'location', 'city', 'state'];
foreach ($required_fields as $field) {
    if (empty($input[$field])) {
        http_response_code(400);
        echo json_encode(['error' => "Field '$field' is required"]);
        exit;
    }
}

// Validate blood type
$valid_blood_types = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
if (!in_array($input['blood_type'], $valid_blood_types)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid blood type']);
    exit;
}

// Validate email format
if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid email format']);
    exit;
}

try {
    $pdo = getDB();
    
    // Check if email already exists
    $stmt = $pdo->prepare("SELECT id FROM donors WHERE email = ?");
    $stmt->execute([$input['email']]);
    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode(['error' => 'Email already registered']);
        exit;
    }
    
    // Insert new donor
    $stmt = $pdo->prepare("
        INSERT INTO donors (name, email, phone, blood_type, location, city, state, is_available) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ");
    
    $is_available = isset($input['is_available']) ? (bool)$input['is_available'] : true;
    
    $stmt->execute([
        $input['name'],
        $input['email'],
        $input['phone'],
        $input['blood_type'],
        $input['location'],
        $input['city'],
        $input['state'],
        $is_available
    ]);
    
    $donor_id = $pdo->lastInsertId();
    
    echo json_encode([
        'success' => true,
        'message' => 'Donor registered successfully',
        'donor_id' => $donor_id
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>

