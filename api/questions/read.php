<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../config/Database.php';
include_once '../models/Question.php';

$database = new Database();
$db = $database->getConnection();

$question = new Question($db);
$stmt = $question->read();
$num = $stmt->rowCount();

if($num > 0) {
    $questions_arr = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        extract($row);
        $question_item = [
            "id" => $id,
            "category" => $category,
            "type" => $type,
            "difficulty" => $difficulty,
            "question" => html_entity_decode($question),
            "correct_answer" => $correct_answer,
            "incorrect_answers" => json_decode($incorrect_answers),
            "created_at" => $created_at
        ];
        array_push($questions_arr, $question_item);
    }
    http_response_code(200);
    echo json_encode(["status" => "success", "count" => $num, "data" => $questions_arr]);
} else {
    http_response_code(404);
    echo json_encode(["status" => "error", "message" => "No questions found."]);
}
?>