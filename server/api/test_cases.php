<?php
require_once __DIR__ . '/../database.php';
require_once __DIR__ . '/_utils.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = get_id_param();

try {
    if ($method === 'GET') {
        if ($id) {
            $stmt = $conn->prepare('
                SELECT test_cases.*, projects.name AS project_name
                FROM test_cases
                JOIN projects ON projects.id = test_cases.project_id
                WHERE test_cases.id = ?
            ');
            $stmt->execute([$id]);
            $test = $stmt->fetch();
            send_json($test ?: []);
        }

        $stmt = $conn->query('
            SELECT test_cases.*, projects.name AS project_name
            FROM test_cases
            JOIN projects ON projects.id = test_cases.project_id
            ORDER BY test_cases.id DESC
        ');
        send_json($stmt->fetchAll());
    }

    if ($method === 'POST') {
        $data = get_json_body();
        require_fields($data, ['project_id', 'status', 'test_name']);

        $stmt = $conn->prepare('
            INSERT INTO test_cases (project_id, status, test_name, executed_at)
            VALUES (?, ?, ?, ?)
        ');
        $stmt->execute([
            intval($data['project_id']),
            $data['status'],
            $data['test_name'],
            $data['executed_at'] ?? null,
        ]);

        send_json(['id' => $conn->lastInsertId()], 201);
    }

    if ($method === 'PUT') {
        if (!$id) {
            send_json(['error' => 'Missing id'], 400);
        }
        $data = get_json_body();

        $stmt = $conn->prepare('
            UPDATE test_cases
            SET project_id = ?, status = ?, test_name = ?, executed_at = ?
            WHERE id = ?
        ');
        $stmt->execute([
            intval($data['project_id'] ?? 0),
            $data['status'] ?? 'Pending',
            $data['test_name'] ?? '',
            $data['executed_at'] ?? null,
            $id,
        ]);

        send_json(['updated' => true]);
    }

    if ($method === 'DELETE') {
        if (!$id) {
            send_json(['error' => 'Missing id'], 400);
        }
        $stmt = $conn->prepare('DELETE FROM test_cases WHERE id = ?');
        $stmt->execute([$id]);
        send_json(['deleted' => true]);
    }

    send_json(['error' => 'Method not allowed'], 405);
} catch (PDOException $e) {
    send_json(['error' => $e->getMessage()], 500);
}
