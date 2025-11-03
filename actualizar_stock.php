<?php
include 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);
$errores = [];

foreach ($data as $item) {
  $id = intval($item['id']);
  $talla = $conn->real_escape_string($item['talla']);
  $qty = intval($item['qty']);
  $title = $conn->real_escape_string($item['title']);

  if ($talla === "Ajustable") {
    // Producto sin talla → revisar stock en productos
    $res = $conn->query("SELECT stock FROM productos WHERE id = $id");
    if ($res && $res->num_rows > 0) {
      $row = $res->fetch_assoc();
      if ($row['stock'] < $qty) {
        $errores[] = "❌ Stock insuficiente para *$title* (Ajustable)";
      }
    } else {
      $errores[] = "❌ Producto no encontrado: *$title*";
    }
  } else {
    // Producto con talla → revisar stock en tallas_producto
    $res = $conn->query("SELECT stock FROM tallas_producto WHERE producto_id = $id AND talla = '$talla'");
    if ($res && $res->num_rows > 0) {
      $row = $res->fetch_assoc();
      if ($row['stock'] < $qty) {
        $errores[] = "❌ Stock insuficiente para *$title*, talla $talla";
      }
    } else {
      $errores[] = "❌ Talla no encontrada para *$title*, talla $talla";
    }
  }
}

if (!empty($errores)) {
  echo json_encode([
    "status" => "error",
    "message" => implode("\n", $errores)
  ]);
  exit;
}

// Si no hay errores, actualizar stock
foreach ($data as $item) {
  $id = intval($item['id']);
  $talla = $conn->real_escape_string($item['talla']);
  $qty = intval($item['qty']);

  if ($talla === "Ajustable") {
    $conn->query("UPDATE productos SET stock = stock - $qty WHERE id = $id");
  } else {
    $conn->query("UPDATE tallas_producto SET stock = stock - $qty WHERE producto_id = $id AND talla = '$talla'");
  }
}

echo json_encode(["status" => "success"]);
$conn->close();
?>
