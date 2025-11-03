<?php
include 'conexion.php';
$id = $_POST['id'];
$conn->query("DELETE FROM productos WHERE id = $id");
echo "Producto eliminado";
$conn->close();
?>
