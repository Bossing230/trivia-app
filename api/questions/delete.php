<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: DELETE");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/Database.php';
include_once '../models/Question.php';

$database = new Database();
$db = $database->getConnection();
$question = new Question($db);

$data = json_decode(file_get_contents("php://input"));
$question->id = $data->id ?? null;

if(!empty($question->id)) {
    if($question->delete()) {
        http_response_code(200);
        echo json_encode(["status" => "success", "message" => "Question deleted successfully."]);
    } else {
        http_response_code(503);
        echo json_encode(["status" => "error", "message" => "Unable to delete question."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Question ID is required."]);
}
?>