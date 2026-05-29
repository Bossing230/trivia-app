<?php
class Database {
    private $host = "127.0.0.1";  // or "localhost"
    private $db_name = "trivia_db";
    private $username = "root";
    private $password = "";       // leave empty for XAMPP/WAMP default
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=utf8mb4", 
                $this->username, 
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        } catch(PDOException $e) {
            echo json_encode([
                "status" => "error", 
                "message" => "Database Connection Failed: " . $e->getMessage()
            ]);
        }
        return $this->conn;
    }
}
?>