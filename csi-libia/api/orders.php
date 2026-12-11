<?php
declare(strict_types=1);

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PATCH, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

$supabaseBaseUrl = "https://taxlqyqwchugtwhluimn.supabase.co/rest/v1/joias";
$supabaseKey     = "sb_publishable_maub3GTWIkhSdNUpqZEkvA_ql0l1rfR";

$method = $_SERVER["REQUEST_METHOD"] ?? "GET";

if ($method === "OPTIONS") {
    http_response_code(204);
    exit;
}

if (
    str_contains($supabaseBaseUrl, "SUA_URL_DO_SUPABASE") ||
    str_contains($supabaseKey, "SUA_CHAVE_ANON_DO_SUPABASE")
) {
    http_response_code(500);
    echo json_encode([
        "erro" => "Configure a URL e a chave anon do Supabase em api/orders.php."
    ]);
    exit;
}

function chamarSupabase(string $url, string $method, string $apiKey, ?array $payload = null): void
{
    $ch = curl_init($url);

    $headers = [
        "apikey: " . $apiKey,
        "Authorization: Bearer " . $apiKey,
        "Content-Type: application/json",
        "Prefer: return=representation"
    ];

    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER     => $headers,
        CURLOPT_CUSTOMREQUEST  => $method,
        CURLOPT_TIMEOUT        => 20
    ]);

    if ($payload !== null) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload, JSON_UNESCAPED_UNICODE));
    }

    $resposta = curl_exec($ch);

    if ($resposta === false) {
        $erroCurl = curl_error($ch);
        curl_close($ch);
        http_response_code(502);
        echo json_encode(["erro" => "Falha ao conectar ao Supabase: " . $erroCurl]);
        exit;
    }

    $statusHttp = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    http_response_code($statusHttp);
    echo $resposta;
}

function validarPayloadJoia(array $input): ?array
{
    $tipoJoia           = trim((string) ($input["tipo_joia"] ?? ""));
    $material           = trim((string) ($input["material"] ?? ""));
    $pedra              = trim((string) ($input["pedra"] ?? ""));
    $preco              = filter_var($input["preco"] ?? null, FILTER_VALIDATE_FLOAT);
    $solicitanteNome    = trim((string) ($input["solicitante_nome"] ?? ""));
    $solicitanteTel     = trim((string) ($input["solicitante_telefone"] ?? ""));
    $solicitanteEmail   = trim((string) ($input["solicitante_email"] ?? ""));

    if (
        $tipoJoia === "" ||
        $material === "" ||
        $pedra === "" ||
        $preco === false ||
        $preco < 0 ||
        $solicitanteNome === "" ||
        $solicitanteTel === "" ||
        $solicitanteEmail === "" ||
        !filter_var($solicitanteEmail, FILTER_VALIDATE_EMAIL)
    ) {
        return null;
    }

    return [
        "tipo_joia"            => $tipoJoia,
        "material"             => $material,
        "pedra"                => $pedra,
        "preco"                => round((float) $preco, 2),
        "solicitante_nome"     => $solicitanteNome,
        "solicitante_telefone" => $solicitanteTel,
        "solicitante_email"    => $solicitanteEmail
    ];
}

if ($method === "GET") {
    chamarSupabase($supabaseBaseUrl . "?select=*&order=id.asc", "GET", $supabaseKey);
    exit;
}

if ($method === "POST") {
    $input = json_decode((string) file_get_contents("php://input"), true);

    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(["erro" => "JSON inválido."]);
        exit;
    }

    $registro = validarPayloadJoia($input);
    if ($registro === null) {
        http_response_code(422);
        echo json_encode(["erro" => "Preencha todos os campos da joia e um e-mail válido."]);
        exit;
    }

    chamarSupabase($supabaseBaseUrl, "POST", $supabaseKey, $registro);
    exit;
}

if ($method === "PATCH") {
    $id = filter_var($_GET["id"] ?? null, FILTER_VALIDATE_INT, ["options" => ["min_range" => 1]]);
    $input = json_decode((string) file_get_contents("php://input"), true);

    if ($id === false || !is_array($input)) {
        http_response_code(400);
        echo json_encode(["erro" => "ID válido ou dados de alteração ausentes."]);
        exit;
    }

    $atualizacao = validarPayloadJoia($input);
    if ($atualizacao === null) {
        http_response_code(422);
        echo json_encode(["erro" => "Dados inválidos para alteração."]);
        exit;
    }

    $urlItem = $supabaseBaseUrl . "?id=eq." . urlencode((string) $id);
    chamarSupabase($urlItem, "PATCH", $supabaseKey, $atualizacao);
    exit;
}

http_response_code(405);
echo json_encode(["erro" => "Método não permitido."]);
