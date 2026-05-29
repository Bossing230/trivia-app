<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/Database.php';
include_once '../models/Question.php';

$database = new Database();
$db = $database->getConnection();
$question = new Question($db);

$data = json_decode(file_get_contents("php://input"));

if(
    !empty($data->category) &&
    !empty($data->question) &&
    !empty($data->correct_answer) &&
    !empty($data->incorrect_answers)
) {
    $question->category = $data->category;
    $question->type = $data->type ?? 'multiple';
    $question->difficulty = $data->difficulty ?? 'medium';
    $question->question = $data->question;
    $question->correct_answer = $data->correct_answer;
    $question->incorrect_answers = $data->incorrect_answers;

    if($question->create()) {
        http_response_code(201);
        echo json_encode(["status" => "success", "message" => "Question created successfully."]);
    } else {
        http_response_code(503);
        echo json_encode(["status" => "error", "message" => "Unable to create question."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Incomplete data. Required: category, question, correct_answer, incorrect_answers"]);
}
?>