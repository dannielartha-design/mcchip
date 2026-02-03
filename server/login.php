<?php
session_start();

// Huwag direktang i-access ang login.php sa browser (GET)
// Kapag hindi POST, ibalik agad sa login page.
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: ../ui/index.html");
    exit();
}

// From here, siguradong POST na.
$rawUsername = $_POST['username'] ?? '';
$username = trim($rawUsername);
$password = trim($_POST['password'] ?? '');

if (empty($username) || empty($password)) {
    echo "<script>alert('Please enter username and password.'); window.location.href='../ui/index.html';</script>";
    exit();
}

// Pinakasimpleng rule: kung admin ang username, papasukin sa admin.html
if (strtolower($username) === 'admin') {
    $_SESSION['user_id'] = 0;
    $_SESSION['username'] = 'admin';
    $_SESSION['role'] = 'admin';

    header("Location: ../ui/admin.html");
    exit();
}

if (!empty($username) && !empty($password)) {
    try {
        require_once 'database.php';

        // Default admin fallback (works even without DB record)
        if ($username === 'admin' && $password === 'admin123') {
            $_SESSION['user_id'] = 0;
            $_SESSION['username'] = 'admin';
            $_SESSION['role'] = 'admin';

            header("Location: ../ui/admin.html");
            exit();
        }

        // Kinukuha ang user info base sa username
        $stmt = $conn->prepare("SELECT * FROM users WHERE username = :username LIMIT 1");
        $stmt->execute(['username' => $username]);
        $user = $stmt->fetch();

        // Password check:
        // - supports hashed passwords (password_verify)
        // - supports plain text passwords (early/testing setups)
        $isValidPassword = false;
        if ($user) {
            $dbPassword = (string)($user['password'] ?? '');
            $isValidPassword = password_verify($password, $dbPassword) || hash_equals($dbPassword, $password);
        }

        if ($user && $isValidPassword) {
            // I-store ang data sa session kasama ang role galing DB
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['role'] = $user['role']; 

            // Kapag admin ang role, sa admin.html pupunta
            if ($user['role'] === 'admin') {
                header("Location: ../ui/admin.html");
            } else {
                // For now, balik na lang sa index.html o ibang dashboard kung meron ka na
                header("Location: ../ui/index.html");
            }
            exit();
        } else {
            // Pag mali ang credentials
            echo "<script>alert('Invalid username or password'); window.location.href='../ui/index.html';</script>";
        }
    } catch (PDOException $e) {
        // Any DB/PHP error: go back to login page (no raw error screen)
        echo "<script>alert('Login error. Please check database connection.'); window.location.href='../ui/index.html';</script>";
    }
}
?>