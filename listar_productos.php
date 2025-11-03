<?php
include 'conexion.php';

$sql = "SELECT * FROM productos";
$result = $conn->query($sql);

$productos = array();
while ($row = $result->fetch_assoc()) {
  $id = $row['id'];
  $estilo = isset($row['estilo']) ? trim(strtoupper($row['estilo'])) : '';

  // Si el estilo requiere tallas, buscar tallas
  if ($estilo === '59FIFTY' || $estilo === '59FIFTY LOW PROFILE') {
    $tallas = array();
    $resTallas = $conn->query("SELECT talla, stock FROM tallas_producto WHERE producto_id = $id");
    while ($t = $resTallas->fetch_assoc()) {
      $tallas[] = $t;
    }
    $row['tallas'] = $tallas;
  } else {
    // Estilos sin talla → enviar campo vacío
    $row['tallas'] = [];
  }

  $productos[] = $row;
}

header('Content-Type: application/json');
echo json_encode($productos);
$conn->close();
?>
