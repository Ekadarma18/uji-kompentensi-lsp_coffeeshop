<?php
header('Content-Type: application/json');
$conn = new mysqli("localhost", "root", "", "db_coffeeshop");

$action = $_GET['action'] ?? '';

// --- AUTHENTICATION ---
if ($action == 'login') {
    $user = $_POST['username'];
    $pass = md5($_POST['password']);
    $res = $conn->query("SELECT * FROM users WHERE username='$user' AND password='$pass'");
    echo json_encode(['success' => $res->num_rows > 0, 'user' => $res->fetch_assoc()]);
} 
elseif ($action == 'register') {
    $user = $_POST['username'];
    $pass = md5($_POST['password']);
    $role = $_POST['role'];
    $sql = "INSERT INTO users (username, password, role) VALUES ('$user', '$pass', '$role')";
    echo json_encode(['success' => $conn->query($sql)]);
}

// --- CRUD TRANSAKSI ---
elseif ($action == 'read') {
    $result = $conn->query("SELECT * FROM transaksi ORDER BY id DESC");
    echo json_encode($result->fetch_all(MYSQLI_ASSOC));
} 
elseif ($action == 'create') {
    $nama = $_POST['nama']; $menu = $_POST['menu']; $harga = $_POST['harga'];
    $qty = $_POST['qty']; $total = $harga * $qty;
    $conn->query("INSERT INTO transaksi (nama_pelanggan, menu, harga, qty, total) VALUES ('$nama', '$menu', $harga, $qty, $total)");
    echo json_encode(['success' => true]);
}
elseif ($action == 'update') {
    $id = $_POST['id'];
    $nama = $_POST['nama'];
    $menu = $_POST['menu'];
    $harga = $_POST['harga'];
    $qty = $_POST['qty'];
    $total = $harga * $qty;
    
    $sql = "UPDATE transaksi SET nama_pelanggan='$nama', menu='$menu', harga=$harga, qty=$qty, total=$total WHERE id=$id";
    echo json_encode(['success' => $conn->query($sql)]);
}
elseif ($action == 'delete') {
    $id = $_POST['id'];
    $conn->query("DELETE FROM transaksi WHERE id=$id");
    echo json_encode(['success' => true]);
}
?>