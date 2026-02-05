<?php
require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/_utils.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = get_id_param();

try {
    if ($method === 'GET') {
        if ($id) {
            $stmt = $conn->prepare('
                SELECT issues.*, projects.name AS project_name
                FROM issues
                JOIN projects ON projects.id = issues.project_id
                WHERE issues.id = ?
            ');
            $stmt->execute([$id]);
            $issue = $stmt->fetch();
            send_json($issue ?: []);
        }

        $stmt = $conn->query('
            SELECT issues.*, projects.name AS project_name
            FROM issues
            JOIN projects ON projects.id = issues.project_id
            ORDER BY issues.id DESC
        ');
        send_json($stmt->fetchAll());
    }

    if ($method === 'POST') {
        $data = get_json_body();
        require_fields($data, ['project_id', 'severity', 'title', 'status']);

        $stmt = $conn->prepare('
            INSERT INTO issues (project_id, severity, title, status, assignee, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
        ');
        $stmt->execute([
            intval($data['project_id']),
            $data['severity'],
            $data['title'],
            $data['status'],
            $data['assignee'] ?? null,
            $data['created_at'] ?? date('Y-m-d'),
        ]);

        send_json(['id' => $conn->lastInsertId()], 201);
    }

    if ($method === 'PUT') {
        if (!$id) {
            send_json(['error' => 'Missing id'], 400);
        }
        $data = get_json_body();

        $stmt = $conn->prepare('
            UPDATE issues
            SET project_id = ?, severity = ?, title = ?, status = ?, assignee = ?, created_at = ?
            WHERE id = ?
        ');
        $stmt->execute([
            intval($data['project_id'] ?? 0),
            $data['severity'] ?? 'Low',
            $data['title'] ?? '',
            $data['status'] ?? 'Open',
            $data['assignee'] ?? null,
            $data['created_at'] ?? date('Y-m-d'),
            $id,
        ]);

        send_json(['updated' => true]);
    }

    if ($method === 'DELETE') {
        if (!$id) {
            send_json(['error' => 'Missing id'], 400);
        }
        $stmt = $conn->prepare('DELETE FROM issues WHERE id = ?');
        $stmt->execute([$id]);
        send_json(['deleted' => true]);
    }

    send_json(['error' => 'Method not allowed'], 405);
} catch (PDOException $e) {
    send_json(['error' => $e->getMessage()], 500);
}
