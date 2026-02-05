<?php
header("Content-Type: application/json");
require __DIR__ . "/database.php";

$q = $pdo->query("SELECT * FROM project_kpi ORDER BY yy DESC, project_name ASC");
echo json_encode($q->fetchAll(PDO::FETCH_ASSOC));
