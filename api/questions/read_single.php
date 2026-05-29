<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../config/Database.php';
include_once '../models/Question.php';

$database = new Database();
$db = $database->getConnection();
$question = new Question($db);

$question->id = isset($_GET['id']) ? $_GET['id'] : die();

$stmt = $question->readSingle();
$row = $stmt->fetch(PDO::FETCH_ASSOC);

if($row) {
    extract($row);
    $question_arr = [
        "id" => $id,
        "category" => $category,
        "type" => $type,
        "difficulty" => $difficulty,
        "question" => html_entity_decode($question),
        "correct_answer" => $correct_answer,
        "incorrect_answers" => json_decode($incorrect_answers),
        "created_at" => $created_at
    ];
    http_response_code(200);
    echo json_encode(["status" => "success", "data" => $question_arr]);
} else {
    http_response_code(404);
    echo json_encode(["status" => "error", "message" => "Question not found."]);
}
?>