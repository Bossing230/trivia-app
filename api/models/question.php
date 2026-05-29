<?php
class Question {
    private $conn;
    private $table = "questions";

    public $id;
    public $category;
    public $type;
    public $difficulty;
    public $question;
    public $correct_answer;
    public $incorrect_answers;
    public $created_at;

    public function __construct($db) {
        $this->conn = $db;
    }

    // READ all
    public function read() {
        $query = "SELECT * FROM " . $this->table . " ORDER BY created_at DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }

    // READ single
    public function readSingle() {
        $query = "SELECT * FROM " . $this->table . " WHERE id = :id LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $this->id);
        $stmt->execute();
        return $stmt;
    }

    // CREATE
    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  (category, type, difficulty, question, correct_answer, incorrect_answers) 
                  VALUES 
                  (:category, :type, :difficulty, :question, :correct_answer, :incorrect_answers)";
        
        $stmt = $this->conn->prepare($query);
        
        $this->incorrect_answers = json_encode($this->incorrect_answers);
        
        $stmt->bindParam(":category", $this->category);
        $stmt->bindParam(":type", $this->type);
        $stmt->bindParam(":difficulty", $this->difficulty);
        $stmt->bindParam(":question", $this->question);
        $stmt->bindParam(":correct_answer", $this->correct_answer);
        $stmt->bindParam(":incorrect_answers", $this->incorrect_answers);
        
        return $stmt->execute();
    }

    // UPDATE
    public function update() {
        $query = "UPDATE " . $this->table . " 
                  SET category = :category, type = :type, difficulty = :difficulty, 
                      question = :question, correct_answer = :correct_answer, 
                      incorrect_answers = :incorrect_answers 
                  WHERE id = :id";
        
        $stmt = $this->conn->prepare($query);
        
        $this->incorrect_answers = json_encode($this->incorrect_answers);
        
        $stmt->bindParam(":category", $this->category);
        $stmt->bindParam(":type", $this->type);
        $stmt->bindParam(":difficulty", $this->difficulty);
        $stmt->bindParam(":question", $this->question);
        $stmt->bindParam(":correct_answer", $this->correct_answer);
        $stmt->bindParam(":incorrect_answers", $this->incorrect_answers);
        $stmt->bindParam(":id", $this->id);
        
        return $stmt->execute();
    }

    // DELETE
    public function delete() {
        $query = "DELETE FROM " . $this->table . " WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $this->id);
        return $stmt->execute();
    }
}
?>