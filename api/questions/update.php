<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: PUT");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/Database.php';
include_once '../models/Question.php';

$database = new Database();
$db = $database->getConnection();
$question = new Question($db);

$data = json_decode(file_get_contents("php://input"));
$question->id = $data->id ?? null;

if(
    !empty($question->id) &&
    !empty($data->category) &&
    !empty($data->question) &&
    !empty($data->correct_answer)
) {
    $question->category = $data->category;
    $question->type = $data->type ?? 'multiple';
    $question->difficulty = $data->difficulty ?? 'medium';
    $question->question = $data->question;
    $question->correct_answer = $data->correct_answer;
    $question->incorrect_answers = $data->incorrect_answers ?? [];

    if($question->update()) {
        http_response_code(200);
        echo json_encode(["status" => "success", "message" => "Question updated successfully."]);
    } else {
        http_response_code(503);
        echo json_encode(["status" => "error", "message" => "Unable to update question."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Incomplete data."]);
}
?>