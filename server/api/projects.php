<?php
require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/_utils.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = get_id_param();

try {
    if ($method === 'GET') {
        if ($id) {
            $stmt = $conn->prepare('SELECT * FROM projects WHERE id = ?');
            $stmt->execute([$id]);
            $project = $stmt->fetch();
            send_json($project ?: []);
        }

        $stmt = $conn->query('SELECT * FROM projects ORDER BY id DESC');
        send_json($stmt->fetchAll());
    }

    if ($method === 'POST') {
        $data = get_json_body();
        require_fields($data, ['name', 'manager', 'status', 'progress']);

        $stmt = $conn->prepare('
            INSERT INTO projects (name, description, manager, status, progress, issues_count, end_date)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ');
        $stmt->execute([
            $data['name'],
            $data['description'] ?? null,
            $data['manager'],
            $data['status'],
            intval($data['progress']),
            intval($data['issues_count'] ?? 0),
            $data['end_date'] ?? null,
        ]);

        send_json(['id' => $conn->lastInsertId()], 201);
    }

    if ($method === 'PUT') {
        if (!$id) {
            send_json(['error' => 'Missing id'], 400);
        }
        $data = get_json_body();

        $stmt = $conn->prepare('
            UPDATE projects
            SET name = ?, description = ?, manager = ?, status = ?, progress = ?, issues_count = ?, end_date = ?
            WHERE id = ?
        ');
        $stmt->execute([
            $data['name'] ?? '',
            $data['description'] ?? null,
            $data['manager'] ?? '',
            $data['status'] ?? 'Active',
            intval($data['progress'] ?? 0),
            intval($data['issues_count'] ?? 0),
            $data['end_date'] ?? null,
            $id,
        ]);

        send_json(['updated' => true]);
    }

    if ($method === 'DELETE') {
        if (!$id) {
            send_json(['error' => 'Missing id'], 400);
        }
        $stmt = $conn->prepare('DELETE FROM projects WHERE id = ?');
        $stmt->execute([$id]);
        send_json(['deleted' => true]);
    }

    send_json(['error' => 'Method not allowed'], 405);
} catch (PDOException $e) {
    send_json(['error' => $e->getMessage()], 500);
}
