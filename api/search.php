<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once '../config/db.php';

try {
    $pdo = getDB();
    
    // Get search parameters
    $blood_type = $_GET['blood_type'] ?? '';
    $city = $_GET['city'] ?? '';
    $state = $_GET['state'] ?? '';
    $available_only = isset($_GET['available_only']) ? (bool)$_GET['available_only'] : true;
    
    // Debug: Log the search parameters
    error_log("Search parameters - blood_type: '$blood_type', city: '$city', state: '$state', available_only: " . ($available_only ? 'true' : 'false'));
    
    // Clean and validate blood_type
    $blood_type = trim($blood_type);
    $valid_blood_types = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    if (!empty($blood_type) && !in_array($blood_type, $valid_blood_types)) {
        error_log("Invalid blood type: '$blood_type'");
        $blood_type = '';
    }
    
    // Build query
    $sql = "SELECT id, name, email, phone, blood_type, location, city, state, is_available, last_donation_date, created_at 
            FROM donors WHERE 1=1";
    $params = [];
    
    if (!empty($blood_type)) {
        $sql .= " AND blood_type = ?";
        $params[] = $blood_type;
        error_log("Added blood_type filter: '$blood_type'");
    } else {
        error_log("No blood_type filter applied");
    }
    
    if (!empty($city)) {
        $sql .= " AND city LIKE ?";
        $params[] = "%$city%";
    }
    
    if (!empty($state)) {
        $sql .= " AND state LIKE ?";
        $params[] = "%$state%";
    }
    
    if ($available_only) {
        $sql .= " AND (is_available = 1 OR is_available IS NULL)";
    }
    
    $sql .= " ORDER BY created_at DESC";
    
    // Debug: Log the final SQL query and parameters
    error_log("Final SQL: $sql");
    error_log("Parameters: " . json_encode($params));
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $donors = $stmt->fetchAll();
    
    // Debug: Log the number of results
    error_log("Found " . count($donors) . " donors");
    
    // Get blood requests if requested
    $include_requests = isset($_GET['include_requests']) ? (bool)$_GET['include_requests'] : false;
    $requests = [];
    
    if ($include_requests) {
        $request_sql = "SELECT * FROM blood_requests WHERE status = 'Open'";
        $request_params = [];
        
        if (!empty($blood_type)) {
            $request_sql .= " AND blood_type = ?";
            $request_params[] = $blood_type;
        }
        
        if (!empty($city)) {
            $request_sql .= " AND city LIKE ?";
            $request_params[] = "%$city%";
        }
        
        if (!empty($state)) {
            $request_sql .= " AND state LIKE ?";
            $request_params[] = "%$state%";
        }
        
        $request_sql .= " ORDER BY urgency DESC, created_at DESC";
        
        $request_stmt = $pdo->prepare($request_sql);
        $request_stmt->execute($request_params);
        $requests = $request_stmt->fetchAll();
    }
    
    echo json_encode([
        'success' => true,
        'donors' => $donors,
        'requests' => $requests,
        'total_donors' => count($donors),
        'total_requests' => count($requests)
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
