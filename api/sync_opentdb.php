<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
ini_set('display_errors', 0);

try {
    require_once __DIR__ . '/config/Database.php';
    require_once __DIR__ . '/models/Question.php';

    $database = new Database();
    $db = $database->getConnection();
    $question = new Question($db);

    $api_url = "https://opentdb.com/api.php?amount=10";
    $response = file_get_contents($api_url);
    
    if ($response === false) {
        throw new Exception("Failed to fetch from OpenTDB. Check internet connection.");
    }
    
    $data = json_decode($response);

    if (!isset($data->response_code) || $data->response_code != 0) {
        throw new Exception("OpenTDB returned an error or no questions available.");
    }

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
        "total_inserted" => $inserted
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>