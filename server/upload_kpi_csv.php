<?php
header("Content-Type: application/json");
require __DIR__ . "/database.php";

if (!isset($_FILES["file"])) {
    http_response_code(400);
    echo json_encode(["error" => "No file uploaded"]);
    exit;
}

$tmp = $_FILES["file"]["tmp_name"];
$handle = fopen($tmp, "r");

if (!$handle) {
    http_response_code(400);
    echo json_encode(["error" => "Cannot read file"]);
    exit;
}

// ✅ TRUNCATE first (outside transaction)
$pdo->exec("TRUNCATE TABLE project_kpi");

// ✅ then transaction for inserts
$pdo->beginTransaction();

try {
    $stmt = $pdo->prepare("
        INSERT INTO project_kpi
        (yy, project_name, total_step, total_issues, software_bug, missed_design, rework_count, otd, developer)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");

    $header = fgetcsv($handle); // skip header row

    while (($row = fgetcsv($handle)) !== false) {
        if (count($row) < 2) continue;

        $stmt->execute([
            trim($row[0] ?? ""),
            trim($row[1] ?? ""),
            (int)($row[2] ?? 0),
            (int)($row[3] ?? 0),
            (int)($row[4] ?? 0),
            (int)($row[5] ?? 0),
            (int)($row[6] ?? 0),
            trim($row[7] ?? ""),
            trim($row[8] ?? "")
        ]);
    }

    fclose($handle);
    $pdo->commit();

    echo json_encode(["success" => true]);

} catch (Exception $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    fclose($handle);
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
