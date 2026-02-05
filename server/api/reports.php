<?php
require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/_utils.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = get_id_param();

try {
    if ($method === 'GET') {
        if ($id) {
            $stmt = $conn->prepare('SELECT * FROM reports WHERE id = ?');
            $stmt->execute([$id]);
            $report = $stmt->fetch();
            send_json($report ?: []);
        }

        $stmt = $conn->query('SELECT * FROM reports ORDER BY report_date DESC, id DESC');
        send_json($stmt->fetchAll());
    }

    if ($method === 'POST') {
        $data = get_json_body();
        require_fields($data, ['title']);

        $stmt = $conn->prepare('
            INSERT INTO reports (title, subtitle, report_date, generated_by, active_projects, total_issues, tests_passed)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ');
        $stmt->execute([
            $data['title'],
            $data['subtitle'] ?? null,
            $data['report_date'] ?? null,
            $data['generated_by'] ?? null,
            intval($data['active_projects'] ?? 0),
            intval($data['total_issues'] ?? 0),
            intval($data['tests_passed'] ?? 0),
        ]);

        send_json(['id' => $conn->lastInsertId()], 201);
    }

    if ($method === 'PUT') {
        if (!$id) {
            send_json(['error' => 'Missing id'], 400);
        }
        $data = get_json_body();

        $stmt = $conn->prepare('
            UPDATE reports
            SET title = ?, subtitle = ?, report_date = ?, generated_by = ?, active_projects = ?, total_issues = ?, tests_passed = ?
            WHERE id = ?
        ');
        $stmt->execute([
            $data['title'] ?? '',
            $data['subtitle'] ?? null,
            $data['report_date'] ?? null,
            $data['generated_by'] ?? null,
            intval($data['active_projects'] ?? 0),
            intval($data['total_issues'] ?? 0),
            intval($data['tests_passed'] ?? 0),
            $id,
        ]);

        send_json(['updated' => true]);
    }

    if ($method === 'DELETE') {
        if (!$id) {
            send_json(['error' => 'Missing id'], 400);
        }
        $stmt = $conn->prepare('DELETE FROM reports WHERE id = ?');
        $stmt->execute([$id]);
        send_json(['deleted' => true]);
    }

    send_json(['error' => 'Method not allowed'], 405);
} catch (PDOException $e) {
    send_json(['error' => $e->getMessage()], 500);
}
