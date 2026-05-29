<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once 'config/Database.php';
include_once 'models/Question.php';

$database = new Database();
$db = $database->getConnection();
$question = new Question($db);

// Fetch from OpenTDB
$api_url = "https://opentdb.com/api.php?amount=10";
$response = file_get_contents($api_url);
$data = json_decode($response);

if($data->response_code == 0) {
    $inserted = 0;
    foreach($data->results as $item) {
        $question->category = $item->category;
        $question->type = $item->type;
        $question->difficulty = $item->difficulty;
        $question->question = html_entity_decode($item->question);
        $question->correct_answer = $item->correct_answer;
        $question->incorrect_answers = $item->incorrect_answers;
        
        if($question->create()) {
            $inserted++;
        }
    }
    http_response_code(201);
    echo json_encode([
        "status" => "success", 
        "message" => "Synced $inserted questions from OpenTDB.",
        "total_received" => count($data->results),
        "total_inserted" => $inserted
    ]);
} else {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Failed to fetch from OpenTDB."]);
}
?>