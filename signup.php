
<?php
include "db.php";

$name = $_POST["name"];
$email = $_POST["email"];
$phone = $_POST["phone"];
$age = $_POST["age"];
$gender = $_POST["gender"];
$password = $_POST["password"];
$confirm_password = $_POST["confirm_password"];

if ($password != $confirm_password) {
    echo "<script>
        alert('Passwords do not match!');
        window.location.href='signup.html';
    </script>";
    exit;
}

$check = $conn->prepare("SELECT id FROM users WHERE email = ?");
$check->bind_param("s", $email);
$check->execute();
$result = $check->get_result();

if ($result->num_rows > 0) {
    echo "<script>
        alert('This email is already registered!');
        window.location.href='signup.html';
    </script>";
    exit;
}

$hashed_password = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare(
    "INSERT INTO users (name, email, phone, age, gender, password)
     VALUES (?, ?, ?, ?, ?, ?)"
);

$stmt->bind_param(
    "sssiss",
    $name,
    $email,
    $phone,
    $age,
    $gender,
    $hashed_password
);

if ($stmt->execute()) {
    echo "<script>
        alert('Account Created Successfully!');
        window.location.href='hamza.html';
    </script>";
} else {
    echo "<script>
        alert('Registration Failed. Please Try Again!');
        window.location.href='signup.html';
    </script>";
}

$stmt->close();
$check->close();
$conn->close();
?>
