
<?php
session_start();
include "db.php";

$email = $_POST["email"];
$phone = $_POST["phone"];
$password = $_POST["password"];

$stmt = $conn->prepare(
    "SELECT id, name, password FROM users WHERE email = ? AND phone = ?"
);

$stmt->bind_param("ss", $email, $phone);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows == 1) {
    $user = $result->fetch_assoc();

    if (password_verify($password, $user["password"])) {
        $_SESSION["user_id"] = $user["id"];
        $_SESSION["user_name"] = $user["name"];

        header("Location: hamza.html");
        exit;
    }
}

echo "Invalid email, phone number or password. ";
echo "<a href='signin.html'>Try Again</a>";

$stmt->close();
$conn->close();
?>
