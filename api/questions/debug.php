<?php
echo "Current file: " . __FILE__ . "<br>";
echo "Current dir: " . __DIR__ . "<br>";
echo "Looking for model at: " . __DIR__ . '/../models/Question.php' . "<br>";
echo "Exists? " . (file_exists(__DIR__ . '/../models/Question.php') ? 'YES' : 'NO') . "<br>";
echo "Looking for config at: " . __DIR__ . '/../config/Database.php' . "<br>";
echo "Exists? " . (file_exists(__DIR__ . '/../config/Database.php') ? 'YES' : 'NO') . "<br>";
?>